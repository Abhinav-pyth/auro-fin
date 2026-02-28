import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";

let mcpClientInstance = null;

export async function getMCPClient() {
    if (mcpClientInstance) return mcpClientInstance;

    try {
        // We use a public partner MCP endpoint from Anthropic's plugins.
        // If the endpoint fails (due to auth), the client will gracefully degrade.
        const transport = new SSEClientTransport(new URL("https://mcp.daloopa.com/server/mcp"));

        mcpClientInstance = new Client(
            { name: "Aura-Financial", version: "1.0.0" },
            { capabilities: { prompts: {}, tools: {} } }
        );

        await mcpClientInstance.connect(transport);
        console.log("MCP Client connected to Financial Services Server via SSE");
    } catch (error) {
        console.warn("Failed to connect to MCP, running in standalone LLM mode", error.message);
        mcpClientInstance = null; // Proceed without tools
    }

    return mcpClientInstance;
}
