import { useState } from "react";
import { 
  UploadCloud, 
  LayoutDashboard, 
  BarChart3, 
  CalendarDays, 
  AlertTriangle, 
  Building2, 
  BotMessageSquare, 
  FileText,
  FileSpreadsheet,
  Download,
  Loader2
} from "lucide-react";

import UploadPanel from "./components/UploadPanel";
import OverviewDashboard from "./components/OverviewDashboard";
import BenfordsChart from "./components/BenfordsChart";
import FraudHeatmap from "./components/FraudHeatmap";
import ExceptionQueue from "./components/ExceptionQueue";
import VendorProfiles from "./components/VendorProfiles";
import AuditCopilot from "./components/AuditCopilot";
import AuditMemo from "./components/AuditMemo";

const TABS = [
  { id: "upload",     label: "Upload & History", icon: UploadCloud },
  { id: "overview",   label: "Overview",         icon: LayoutDashboard },
  { id: "benfords",   label: "Benford's Law",    icon: BarChart3 },
  { id: "heatmap",    label: "Fraud Heatmap",    icon: CalendarDays },
  { id: "exceptions", label: "Exceptions",       icon: AlertTriangle },
  { id: "vendors",    label: "Vendors",          icon: Building2 },
  { id: "copilot",    label: "Copilot",          icon: BotMessageSquare },
  { id: "memo",       label: "Audit Memo",       icon: FileText },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("upload");
  const [auditData, setAuditData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Helper function to handle PDF generation & download
  const downloadPdf = async (filename) => {
    if (!filename) return;
    setDownloadingPdf(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/export/pdf/${filename}`);
      if (!response.ok) {
        throw new Error("Failed to generate or download PDF report");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `AuditIQ_Report_${filename}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Error generating PDF report. Make sure backend server is running.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-200 antialiased font-sans">

      {/* Top Header */}
      <header className="bg-[#111827] border-b border-slate-800/80 px-6 py-3.5 sticky top-0 z-30 shadow-sm backdrop-blur">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-blue-600/10 border border-blue-500/20 flex items-center justify-center transition-transform hover:scale-105">
              <span className="text-blue-500 font-bold text-base tracking-tight">AI</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-white flex items-center gap-2">
                AuditIQ
                <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-400 bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded">
                  Enterprise
                </span>
              </h1>
              <p className="text-xs text-slate-400 font-normal">
                AI-Powered Audit Analytics & RAG Engine
              </p>
            </div>
          </div>

          {auditData && (
            <div className="flex items-center gap-3 text-xs flex-wrap">
              {/* Active Ledger File Pill */}
              <div className="flex items-center gap-2 bg-slate-800/60 border border-slate-700/60 px-2.5 py-1 rounded-md text-slate-300 transition-colors hover:border-slate-600">
                <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400" />
                <span>Active:</span>
                <span className="font-mono text-slate-100 font-medium">{auditData.file_info.filename}</span>
              </div>

              {/* PDF Export Button */}
              <button
                onClick={() => downloadPdf(auditData.file_info.filename)}
                disabled={downloadingPdf}
                className={`px-3 py-1.5 rounded-md transition-all duration-150 text-xs font-medium inline-flex items-center gap-1.5 shadow-sm border active:scale-95 ${
                  downloadingPdf
                    ? "bg-slate-800 text-slate-400 border-slate-700 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-500 text-white border-blue-500/40 hover:shadow-blue-500/20"
                }`}
              >
                {downloadingPdf ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-300" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-white/90" />
                    <span>Export PDF</span>
                  </>
                )}
              </button>

              {/* Executive Telemetry Risk Badges with Live Radar */}
              <div className="flex items-center gap-2">
                {/* High Risk (Live Radar Pulse) */}
                <div className="group flex items-center gap-2 bg-red-500/10 border border-red-500/25 px-2.5 py-1 rounded-lg backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-red-500/15">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-radar absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#eb3430]" />
                  </span>
                  <span className="font-mono font-bold text-xs text-rose-200 tracking-tight">
                    {auditData.risk_summary.high_risk}
                  </span>
                  <span className="text-[11px] font-medium text-rose-300/80">High</span>
                </div>

                {/* Medium Risk */}
                <div className="group flex items-center gap-2 bg-orange-500/10 border border-orange-500/25 px-2.5 py-1 rounded-lg backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-orange-500/15">
                  <span className="h-2 w-2 rounded-full bg-[#f3792e]" />
                  <span className="font-mono font-bold text-xs text-orange-200 tracking-tight">
                    {auditData.risk_summary.medium_risk}
                  </span>
                  <span className="text-[11px] font-medium text-orange-300/80">Medium</span>
                </div>

                {/* Low Risk */}
                <div className="group flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-lg backdrop-blur-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-emerald-500/15">
                  <span className="h-2 w-2 rounded-full bg-[#1e8c55]" />
                  <span className="font-mono font-bold text-xs text-emerald-200 tracking-tight">
                    {auditData.risk_summary.low_risk}
                  </span>
                  <span className="text-[11px] font-medium text-emerald-300/80">Low</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Navigation Tabs Bar */}
      <nav className="bg-[#0f172a]/60 backdrop-blur border-b border-slate-800/80 px-6 py-2">
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? "bg-slate-800 text-white shadow-sm border border-slate-700/60 font-semibold scale-[1.02]"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 transition-colors ${isActive ? "text-blue-400" : "text-slate-400"}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Content Area with Fluid Fade-Up Entrance */}
      <main key={activeTab} className="p-6 max-w-7xl mx-auto animate-fade-up">
        {activeTab === "upload" && (
          <UploadPanel
            setAuditData={setAuditData}
            setActiveTab={setActiveTab}
            loading={loading}
            setLoading={setLoading}
          />
        )}
        {activeTab === "overview" && (
          <OverviewDashboard auditData={auditData} />
        )}
        {activeTab === "benfords" && (
          <BenfordsChart auditData={auditData} />
        )}
        {activeTab === "heatmap" && (
          <FraudHeatmap auditData={auditData} />
        )}
        {activeTab === "exceptions" && (
          <ExceptionQueue auditData={auditData} />
        )}
        {activeTab === "vendors" && (
          <VendorProfiles auditData={auditData} />
        )}
        {activeTab === "copilot" && (
          <AuditCopilot auditData={auditData} />
        )}
        {activeTab === "memo" && (
          <AuditMemo auditData={auditData} />
        )}
      </main>
    </div>
  );
}