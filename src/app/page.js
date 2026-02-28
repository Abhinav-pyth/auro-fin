"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Send, Terminal, TrendingUp, BookOpen, Wallet, Activity, Bot, ChevronRight, AlertCircle } from "lucide-react";

// Simulated NIFTY Option Chain Data
const MOCK_OPTIONS_CHAIN = [
  { strike: 21800, callLTP: 450.2, callOI: 120500, putLTP: 15.4, putOI: 45000 },
  { strike: 21900, callLTP: 360.5, callOI: 180200, putLTP: 28.1, putOI: 62000 },
  { strike: 22000, callLTP: 280.1, callOI: 245000, putLTP: 45.6, putOI: 85000 },
  { strike: 22100, callLTP: 210.8, callOI: 310000, putLTP: 70.2, putOI: 120000 },
  { strike: 22200, callLTP: 150.4, callOI: 450000, putLTP: 105.8, putOI: 180000 }, // ATM Approx
  { strike: 22300, callLTP: 98.5, callOI: 520000, putLTP: 155.3, putOI: 210000 },
  { strike: 22400, callLTP: 60.2, callOI: 680000, putLTP: 220.1, putOI: 150000 },
  { strike: 22500, callLTP: 35.1, callOI: 850000, putLTP: 295.5, putOI: 95000 },
];

const MOCK_NIFTY_INTRADAY = Array.from({ length: 40 }).map((_, i) => ({
  time: `09:${(15 + i).toString().padStart(2, '0')}`,
  value: 22150 + Math.sin(i * 0.2) * 50 + Math.random() * 20
}));

export default function Home() {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [messages, setMessages] = useState([
    { id: 1, role: "assistant", text: "Welcome to Aura FnO. I am Qwen 2.5, your dedicated AI trading assistant. How can I analyze the Indian Markets for you today?" }
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const newUserMsg = { id: Date.now(), role: "user", text: input };
    setMessages(prev => [...prev, newUserMsg]);
    setInput("");

    try {
      const apiMessages = [...messages, newUserMsg].map(m => ({ role: m.role, content: m.text }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Server error");

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: "assistant",
        text: data.content
      }]);

    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: "assistant",
        text: `Error connecting to Qwen: ${err.message}`
      }]);
    }
  };

  const renderDashboard = () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', height: '100%' }}>
      {/* Left Column - Market Data */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

        {/* Top Ticker Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          {['NIFTY 50', 'BANKNIFTY', 'INDIA VIX'].map((idx, i) => (
            <div key={idx} className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{idx}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                {i === 0 ? '22,212.45' : i === 1 ? '46,811.20' : '15.24'}
              </div>
              <div style={{ color: i === 2 ? 'var(--accent-cyan)' : '#10b981', fontSize: '0.9rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                {i === 2 ? '-1.2%' : '+0.45%'} <TrendingUp size={14} />
              </div>
            </div>
          ))}
        </div>

        {/* Intraday Chart */}
        <div className="glass-panel" style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>NIFTY 50 - Intraday</h3>
          <div style={{ flex: 1, minHeight: '200px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MOCK_NIFTY_INTRADAY}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="time" stroke="var(--text-secondary)" tick={{ fontSize: 12 }} />
                <YAxis domain={['auto', 'auto']} stroke="var(--text-secondary)" tick={{ fontSize: 12 }} />
                <RechartsTooltip
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                />
                <ReferenceLine y={22150} stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />
                <Line type="monotone" dataKey="value" stroke="var(--accent-blue)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Options Chain */}
        <div className="glass-panel" style={{ padding: '1.5rem', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem' }}>Live Options Chain (NIFTY - 29 FEB)</h3>
            <button style={{ background: 'var(--gradient-main)', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', color: 'white', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 'bold' }}>
              Simulator Mode
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Call OI</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Call LTP</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)' }}>STRIKE</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Put LTP</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Put OI</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_OPTIONS_CHAIN.map((row, i) => {
                  const isAtm = row.strike === 22200;
                  return (
                    <tr key={i} style={{
                      borderBottom: '1px solid rgba(255,255,255,0.05)',
                      background: isAtm ? 'rgba(59, 130, 246, 0.1)' : 'transparent'
                    }}>
                      <td style={{ padding: '0.75rem', textAlign: 'right', color: '#ff4d4f' }}>{(row.callOI / 1000).toFixed(1)}K</td>
                      <td style={{ padding: '0.75rem', textAlign: 'right' }}>₹{row.callLTP.toFixed(1)}</td>
                      <td style={{ padding: '0.75rem', textAlign: 'center', fontWeight: 'bold', background: 'rgba(255,255,255,0.02)' }}>
                        {row.strike}
                      </td>
                      <td style={{ padding: '0.75rem', textAlign: 'left' }}>₹{row.putLTP.toFixed(1)}</td>
                      <td style={{ padding: '0.75rem', textAlign: 'left', color: '#10b981' }}>{(row.putOI / 1000).toFixed(1)}K</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right Column - Qwen 2.5 AI Chat */}
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Bot size={20} color="var(--accent-cyan)" />
          <h3 style={{ fontSize: '1rem', fontWeight: '600' }}>Qwen 2.5 Trade Assistant</h3>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  display: 'flex', gap: '0.75rem',
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '90%'
                }}
              >
                <div style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  background: msg.role === 'user' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${msg.role === 'user' ? 'rgba(59, 130, 246, 0.4)' : 'var(--border-color)'}`,
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem',
                  lineHeight: '1.5'
                }}>
                  {msg.text}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={endRef} />
        </div>

        <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about PCR, Hedging, Greeks..."
              style={{
                flex: 1, background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)',
                color: 'white', fontSize: '0.9rem', padding: '0.75rem 1rem', borderRadius: '8px',
                outline: 'none'
              }}
            />
            <button type="submit" style={{
              background: 'var(--gradient-main)', color: 'white', border: 'none',
              width: 42, borderRadius: '8px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer'
            }}>
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
          <div style={{ background: 'var(--gradient-main)', padding: '0.5rem', borderRadius: '8px' }}>
            <Activity size={24} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.2rem', fontWeight: 'bold', lineHeight: 1 }}>Aura FnO</h1>
            <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)' }}>INDIAN MARKETS</span>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          {[
            { icon: Terminal, label: 'Dashboard' },
            { icon: Wallet, label: 'Simulator/Portfolio' },
            { icon: BookOpen, label: 'Education Hub' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={() => setActiveTab(item.label)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.85rem 1rem', borderRadius: '8px', border: 'none',
                  background: activeTab === item.label ? 'rgba(255,255,255,0.08)' : 'transparent',
                  color: activeTab === item.label ? 'var(--text-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer', textAlign: 'left', fontSize: '0.95rem',
                  transition: 'all 0.2s ease', fontWeight: activeTab === item.label ? '500' : 'normal'
                }}
              >
                <Icon size={18} color={activeTab === item.label ? 'var(--accent-cyan)' : 'currentColor'} />
                {item.label}
                {activeTab === item.label && <ChevronRight size={16} style={{ marginLeft: 'auto' }} />}
              </button>
            )
          })}
        </nav>

        <div style={{ padding: '1rem', background: 'rgba(255,200,0,0.1)', borderRadius: '8px', border: '1px solid rgba(255,200,0,0.2)', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
          <AlertCircle size={16} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
          <p style={{ fontSize: '0.75rem', color: '#fcd34d', margin: 0, lineHeight: 1.4 }}>
            Trading derivatives involves high risk. Use the Simulator to practice.
          </p>
        </div>
      </aside>

      {/* Main Container */}
      <main className="main-content" style={{ padding: '1.5rem 2rem', overflow: 'hidden' }}>
        {activeTab === 'Dashboard' && renderDashboard()}

        {activeTab !== 'Dashboard' && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', color: 'var(--text-secondary)' }}>
            <BookOpen size={64} style={{ marginBottom: '1rem', opacity: 0.2 }} />
            <h2>{activeTab} Module</h2>
            <p>Component under construction in Phase 2/3.</p>
          </div>
        )}
      </main>
    </div>
  );
}
