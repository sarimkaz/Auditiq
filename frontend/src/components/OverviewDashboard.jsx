import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { 
  ArrowLeftRight, 
  AlertTriangle, 
  IndianRupee, 
  CheckCircle2, 
  ShieldAlert, 
  Activity,
  Zap,
  Clock,
  FileSpreadsheet,
  CheckCheck,
  BarChart2
} from "lucide-react";

// Vibrant custom palette matches
const PIE_COLORS = [
  "#eb333098", // High Risk: Vivid Red
  "#f3792ead", // Medium Risk: Vibrant Orange
  "#1e8c5563", // Low Risk: Solid Green
];

export default function OverviewDashboard({ auditData }) {
  if (!auditData) return (
    <div className="text-center text-slate-500 mt-20 py-12 bg-[#111827] rounded-xl border border-slate-800 max-w-lg mx-auto">
      <BarChart2 className="w-10 h-10 mx-auto mb-3 text-slate-600" />
      <p className="text-sm font-medium text-slate-300">No active audit loaded</p>
      <p className="text-xs text-slate-500 mt-1">Upload a ledger spreadsheet to populate dashboard telemetry.</p>
    </div>
  );

  const { file_info, risk_summary, top_priorities } = auditData;

  const pieData = [
    { name: "High Risk", value: risk_summary.high_risk, color: "#eb3430" },
    { name: "Medium Risk", value: risk_summary.medium_risk, color: "#f3792e" },
    { name: "Low Risk", value: risk_summary.low_risk, color: "#1e8c55" },
  ];

  const totalRisks = risk_summary.high_risk + risk_summary.medium_risk + risk_summary.low_risk;

  const statsCards = [
    { 
      label: "Total Transactions", 
      value: file_info.total_rows.toLocaleString(), 
      icon: ArrowLeftRight, 
      pillClass: "bg-sky-500/10 text-sky-300 border-sky-500/20",
      iconBox: "text-sky-400 bg-sky-500/10 border-sky-500/20"
    },
    { 
      label: "Total Exceptions", 
      value: risk_summary.total_flags, 
      icon: AlertTriangle, 
      pillClass: "bg-red-500/10 text-rose-300 border-red-500/20",
      iconBox: "text-rose-400 bg-red-500/10 border-red-500/20"
    },
    { 
      label: "Financial Exposure", 
      value: risk_summary.exposure_formatted, 
      icon: IndianRupee, 
      pillClass: "bg-sky-500/10 text-sky-300 border-sky-500/20",
      iconBox: "text-sky-400 bg-sky-500/10 border-sky-500/20"
    },
    { 
      label: "Data Quality Score", 
      value: `${file_info.quality_score}%`, 
      icon: CheckCircle2, 
      pillClass: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
      iconBox: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
    },
    { 
      label: "High Risk Flags", 
      value: risk_summary.high_risk, 
      icon: ShieldAlert, 
      pillClass: "bg-red-500/10 text-rose-300 border-red-500/20",
      iconBox: "text-rose-400 bg-red-500/10 border-red-500/20"
    },
    { 
      label: "Overall Risk Level", 
      value: risk_summary.overall_risk || "HIGH", 
      icon: Activity, 
      pillClass: (risk_summary.overall_risk === "HIGH" || risk_summary.overall_risk === "CRITICAL")
        ? "bg-red-500/10 text-rose-300 border-red-500/20"
        : risk_summary.overall_risk === "LOW"
        ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
        : "bg-sky-500/10 text-sky-300 border-sky-500/20",
      iconBox: (risk_summary.overall_risk === "HIGH" || risk_summary.overall_risk === "CRITICAL")
        ? "text-rose-400 bg-red-500/10 border-red-500/20"
        : "text-sky-400 bg-sky-500/10 border-sky-500/20"
    },
  ];

  return (
    <div className="space-y-6">

      {/* Analysis Complete Overview Strip */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Zap className="w-4 h-4" />
          </div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-200">
            Automated Audit Analysis Completed
          </h2>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs border-t border-slate-800/80 pt-4">
          <div>
            <p className="text-slate-500 mb-1 flex items-center gap-1.5 font-medium">
              <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400" />
              File Analyzed
            </p>
            <p className="text-slate-200 font-mono font-medium truncate">{file_info.filename}</p>
          </div>
          <div>
            <p className="text-slate-500 mb-1 flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Manual Estimate
            </p>
            <p className="text-slate-500 font-medium line-through">~2-3 Weeks</p>
          </div>
          <div>
            <p className="text-slate-500 mb-1 flex items-center gap-1.5 font-medium">
              <CheckCheck className="w-3.5 h-3.5 text-blue-400" />
              AuditIQ Processing
            </p>
            <p className="text-blue-400 font-semibold">&lt; 3 Seconds</p>
          </div>
          <div>
            <p className="text-slate-500 mb-1 flex items-center gap-1.5 font-medium">
              <Activity className="w-3.5 h-3.5 text-slate-400" />
              Columns Detected
            </p>
            <p className="text-slate-200 font-medium">{file_info.columns.length} Schema Fields</p>
          </div>
        </div>
      </div>

      {/* Translucent KPI Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statsCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div 
              key={i} 
              className="bg-[#111827]/80 backdrop-blur border border-slate-800/90 rounded-xl p-5 transition-all hover:border-slate-700 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">
                  {card.label}
                </span>
                <div className={`p-2 rounded-lg border ${card.iconBox}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              {/* Frosted Translucent Pill Housing the Value */}
              <div className="flex items-baseline">
                <div className={`inline-flex items-center px-3.5 py-1.5 rounded-lg border shadow-sm backdrop-blur-sm ${card.pillClass}`}>
                  <span className="text-xl font-bold font-mono tracking-tight leading-none">
                    {card.value}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Priorities Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Refined Donut Chart with Embedded Center Metric */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-slate-800/80 pb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Risk Distribution Breakdown
            </h3>
            <span className="text-[11px] text-slate-500">Categorized by Severity</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-2">
            {/* Donut Container with Centered Readout */}
            <div className="relative w-56 h-56 shrink-0 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={66}
                    outerRadius={84}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((_, index) => (
                      <Cell 
                        key={index} 
                        fill={PIE_COLORS[index]} 
                        className="transition-opacity duration-150 hover:opacity-85"
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "#0f172a", 
                      border: "1px solid #334155", 
                      borderRadius: "6px",
                      fontSize: "12px",
                      color: "#f8fafc"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Centered Total Readout */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-2xl font-bold font-mono text-slate-100 leading-none">
                  {totalRisks}
                </span>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500 mt-1">
                  Total Items
                </span>
              </div>
            </div>

            {/* Severity Value Stack */}
            <div className="w-full flex flex-col gap-2.5">
              {pieData.map((item, idx) => {
                const percentage = totalRisks > 0 ? ((item.value / totalRisks) * 100).toFixed(1) : 0;
                return (
                  <div 
                    key={idx} 
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-900/40 border border-slate-800/80 hover:border-slate-700/80 transition-all"
                  >
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-2.5 h-2.5 rounded-full shadow-sm" 
                        style={{ backgroundColor: item.color }} 
                      />
                      <div>
                        <p className="text-xs font-medium text-slate-200 leading-tight">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {percentage}% of total
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span 
                        className="font-mono text-base font-bold tracking-tight block"
                        style={{ color: item.color }}
                      >
                        {item.value}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Priority Investigation Queue */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-800/80 pb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#eb3430]" />
                Priority Investigation Queue
              </h3>
              <span className="text-[11px] text-slate-500">Top 3 Critical Vectors</span>
            </div>

            <div className="space-y-3">
              {top_priorities.map((item, i) => (
                <div key={i} className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5 transition-colors hover:border-slate-700">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-slate-100 text-xs font-semibold">{item.type}</span>
                    <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border tracking-wide ${
                      item.final_risk === 'HIGH'
                        ? 'bg-red-500/10 text-[#eb3430] border-red-500/20'
                        : item.final_risk === 'MEDIUM'
                        ? 'bg-orange-500/10 text-[#f3792e] border-orange-500/20'
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {item.final_risk}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs line-clamp-2 leading-relaxed">{item.description}</p>
                  <p className="text-blue-400 text-[11px] font-medium mt-2 flex items-center gap-1">
                    <span>Action:</span> {item.investigation_priority}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}