import { useState } from "react";
import axios from "axios";
import { 
  BotMessageSquare, 
  Send, 
  BookOpen, 
  Database, 
  Sparkles, 
  User, 
  Loader2,
  AlertCircle
} from "lucide-react";

const SUGGESTED_QUESTIONS = [
  "What are the top 3 risks I should investigate first?",
  "Which vendor has the highest fraud risk?",
  "What does ISA 240 say about threshold splitting and weekend payments?",
  "How does CARO 2020 require auditors to handle unverified GRNs?",
  "Are there any weekend transactions I should be concerned about?",
  "What is the total financial exposure?",
];

export default function AuditCopilot({ auditData }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "AuditIQ Copilot is ready. You can analyze ledger outliers directly or query statutory guidelines (ISA 240, ISA 315, CARO 2020) via the RAG vector index.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("rag"); // "rag" or "data"

  const dataSummary = auditData
    ? `
    File: ${auditData.file_info.filename}
    Total Transactions: ${auditData.file_info.total_rows}
    Total Exceptions: ${auditData.risk_summary.total_flags}
    High Risk: ${auditData.risk_summary.high_risk}
    Medium Risk: ${auditData.risk_summary.medium_risk}
    Low Risk: ${auditData.risk_summary.low_risk}
    Financial Exposure: ${auditData.risk_summary.exposure_formatted}
    Overall Risk: ${auditData.risk_summary.overall_risk}
    Top Findings: ${auditData.top_priorities.map((p) => p.type).join(", ")}
    Benford's Risk: ${auditData.benfords_analysis?.risk_level || "N/A"}
  `
    : "";

  const sendMessage = async (question) => {
    const q = question || input;
    if (!q.trim()) return;

    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);

    try {
      let responseText = "";

      if (mode === "rag") {
        const res = await axios.post("http://127.0.0.1:8000/copilot/ask", {
          question: q,
        });
        responseText = res.data.answer;
      } else {
        if (!auditData) {
          responseText = "Please upload or select an audit file first to analyze ledger data.";
        } else {
          const res = await axios.post("http://127.0.0.1:8000/query", {
            question: q,
            data_summary: dataSummary,
          });
          responseText = res.data.answer;
        }
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: responseText },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Unable to process query. Please verify that the backend services and vector store are running.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">

      {/* Header with Mode Toggle */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <BotMessageSquare className="w-5 h-5 text-blue-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-100 flex items-center gap-2">
              Audit Copilot
              <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20 font-mono font-medium">
                RAG Indexed
              </span>
            </h2>
          </div>
          <p className="text-slate-400 text-xs mt-1">
            Grounded in ISA 240, ISA 315, and CARO 2020 regulatory vector databases.
          </p>
        </div>

        {/* Mode Selector Pill Buttons */}
        <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setMode("rag")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              mode === "rag"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            RAG Standards Search
          </button>
          <button
            onClick={() => setMode("data")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              mode === "data"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Ledger Query
          </button>
        </div>
      </div>

      {/* Suggested Prompts */}
      <div>
        <p className="text-slate-400 text-xs font-medium mb-2.5 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-blue-400" />
          Suggested Forensic Inquiries:
        </p>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((q, i) => (
            <button
              key={i}
              onClick={() => sendMessage(q)}
              className="bg-slate-900/80 hover:bg-slate-800 text-slate-300 text-xs px-3 py-1.5 rounded-lg transition-colors text-left border border-slate-800 hover:border-slate-700"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Conversation Box */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden shadow-lg flex flex-col">

        {/* Messages Feed */}
        <div className="h-96 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={i}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-2xl rounded-xl px-4 py-3 text-xs leading-relaxed ${
                    isUser
                      ? "bg-blue-600 text-white"
                      : "bg-slate-900 text-slate-200 border border-slate-800"
                  }`}
                >
                  {!isUser && (
                    <div className="flex items-center gap-1.5 text-blue-400 text-[11px] font-semibold mb-1">
                      <BotMessageSquare className="w-3.5 h-3.5" />
                      <span>AuditIQ Copilot</span>
                    </div>
                  )}
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            );
          })}

          {/* Loading Indicator */}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-900 rounded-xl px-4 py-3 border border-slate-800 flex items-center gap-2 text-xs text-slate-400">
                <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                <span>Searching vector store and drafting synthesis...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="border-t border-slate-800 p-3.5 flex gap-2 bg-slate-900/60">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder={
              mode === "rag"
                ? "Ask about ISA 240, ISA 315, CARO 2020 rules..."
                : "Query ledger exceptions and vendor risk profiles..."
            }
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2 text-slate-100 text-xs placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium px-4 py-2 rounded-lg transition-colors text-xs inline-flex items-center gap-1.5 shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            Send
          </button>
        </div>
      </div>
    </div>
  );
}