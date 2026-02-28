import { getMCPClient } from "@/lib/mcpClient";

export async function POST(req) {
    try {
        const { messages } = await req.json();

        const client = await getMCPClient();
        let tools = [];

        if (client) {
            try {
                const result = await client.listTools();
                tools = result.tools.map(t => ({
                    type: "function",
                    function: {
                        name: t.name,
                        description: t.description,
                        parameters: t.inputSchema || { type: "object", properties: {} }
                    }
                }));
            } catch (e) {
                console.warn("Could not list MCP tools, continuing without them.");
            }
        }

        // Prepare call to local Ollama (Ensure Qwen 2.5 is pulled and running)
        const bodyPayload = {
            model: "qwen2.5",
            messages,
            stream: false
        };

        if (tools.length > 0) {
            bodyPayload.tools = tools;
        }

        const response = await fetch("http://127.0.0.1:11434/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bodyPayload)
        });

        if (!response.ok) {
            throw new Error(`Ollama API error: ${response.status}`);
        }

        const ollamaData = await response.json();
        if (!ollamaData.message) {
            throw new Error("Invalid response format from Ollama.");
        }

        // Check if model decided to call a tool
        if (ollamaData.message.tool_calls && ollamaData.message.tool_calls.length > 0) {
            const toolCall = ollamaData.message.tool_calls[0].function;
            if (client) {
                try {
                    const mcpResult = await client.callTool({
                        name: toolCall.name,
                        arguments: toolCall.arguments
                    });

                    // Inject tool result and make 2nd call to synthesize response
                    const updatedMessages = [
                        ...messages,
                        ollamaData.message,
                        {
                            role: "tool",
                            content: JSON.stringify(mcpResult.content)
                        }
                    ];

                    const finalResponse = await fetch("http://127.0.0.1:11434/api/chat", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            model: "qwen2.5",
                            messages: updatedMessages,
                            stream: false
                        })
                    });

                    const finalData = await finalResponse.json();
                    return new Response(JSON.stringify({ content: finalData.message.content }), { status: 200 });

                } catch (toolError) {
                    return new Response(JSON.stringify({ content: `Tool Execution Failed: ${toolError.message}` }), { status: 500 });
                }
            }
        }

        // Standard LLM response
        return new Response(JSON.stringify({ content: ollamaData.message.content }), { status: 200 });

    } catch (error) {
        console.error("Chat Route Error:", error);

        // Check if it's an Ollama connection issue to give clear feedback
        if (error.cause?.code === 'ECONNREFUSED' || error.message.includes('fetch failed')) {
            return new Response(JSON.stringify({ error: "Cannot connect to local Ollama. Please ensure 'ollama run qwen2.5' is active on localhost:11434." }), { status: 503 });
        }

        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
}
