import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import { 
  Building2, 
  AlertTriangle, 
  ShieldAlert, 
  Activity, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  Calendar,
  Layers
} from "lucide-react";

export default function VendorProfiles({ auditData }) {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("ALL");

  if (!auditData) return (
    <div className="text-center text-slate-500 mt-20 py-12 bg-[#111827] rounded-xl border border-slate-800 max-w-lg mx-auto">
      <Building2 className="w-10 h-10 mx-auto mb-3 text-slate-600" />
      <p className="text-sm font-medium text-slate-300">No active audit loaded</p>
      <p className="text-xs text-slate-500 mt-1">Upload a ledger with vendor data to view risk profiles.</p>
    </div>
  );

  const vendors = auditData.patterns?.vendor_profiles || [];

  if (vendors.length === 0) return (
    <div className="text-center text-slate-500 mt-20 py-12 bg-[#111827] rounded-xl border border-slate-800 max-w-lg mx-auto">
      <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-amber-400" />
      <p className="text-sm font-medium text-slate-200">No Vendor Data Found</p>
      <p className="text-xs text-slate-500 mt-1">Make sure your file has a recognized vendor or supplier column.</p>
    </div>
  );

  const filtered = filter === "ALL"
    ? vendors
    : vendors.filter(v => v.risk_level === filter);

  const riskBadge = (risk) => {
    switch (risk) {
      case "HIGH":
        return "bg-red-500/10 text-[#eb3430] border-red-500/20";
      case "MEDIUM":
        return "bg-orange-500/10 text-[#f3792e] border-orange-500/20";
      case "LOW":
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
  };

  const riskBarColor = (risk) => {
    switch (risk) {
      case "HIGH": return "bg-[#eb3430]";
      case "MEDIUM": return "bg-[#f3792e]";
      case "LOW":
      default: return "bg-[#1e8c55]";
    }
  };

  const chartData = vendors
    .slice(0, 10)
    .map(v => ({
      name: v.vendor.length > 14 ? v.vendor.substring(0, 14) + "…" : v.vendor,
      spend: v.total_paid,
      risk: v.risk_score,
    }));

  const highRiskCount = vendors.filter(v => v.risk_level === "HIGH").length;
  const avgRisk = Math.round(vendors.reduce((s, v) => s + v.risk_score, 0) / (vendors.length || 1));

  const summaryCards = [
    {
      label: "Total Vendors Analyzed",
      value: vendors.length,
      icon: Building2,
      pillClass: "bg-sky-500/10 text-sky-300 border-sky-500/20",
      iconBox: "text-sky-400 bg-sky-500/10 border-sky-500/20"
    },
    {
      label: "High Risk Vendors",
      value: highRiskCount,
      icon: ShieldAlert,
      pillClass: "bg-red-500/10 text-rose-300 border-red-500/20",
      iconBox: "text-rose-400 bg-red-500/10 border-red-500/20"
    },
    {
      label: "Population Average Risk",
      value: `${avgRisk}/100`,
      icon: Activity,
      pillClass: avgRisk > 50 ? "bg-red-500/10 text-rose-300 border-red-500/20" : "bg-sky-500/10 text-sky-300 border-sky-500/20",
      iconBox: "text-sky-400 bg-sky-500/10 border-sky-500/20"
    },
  ];

  return (
    <div className="space-y-6">

      {/* Header Explainer */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Building2 className="w-4 h-4 text-blue-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Vendor Risk Profiling & Concentration
          </h2>
        </div>
        <p className="text-slate-400 text-xs leading-relaxed max-w-3xl">
          Automated compliance screening tracking round-sum payments, non-business-hour transactions, and low-frequency outlier suppliers against risk score thresholds.
        </p>
      </div>

      {/* Summary Metrics in Frosted Translucent Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {summaryCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div 
              key={i} 
              className="bg-[#111827]/80 backdrop-blur border border-slate-800/90 rounded-xl p-5 transition-all duration-200 hover:border-slate-700 hover:-translate-y-0.5 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className={`p-2 rounded-lg border ${card.iconBox}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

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

      {/* Top 10 Spend Bar Chart */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b border-slate-800/80 pb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Top 10 Vendors by Total Cleared Volume
          </h3>
          <span className="text-[11px] text-slate-500">Cumulative Spend (₹ INR)</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" />
              <XAxis
                dataKey="name"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                angle={-15}
                textAnchor="end"
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => `₹${val >= 10000000 ? `${(val / 10000000).toFixed(1)}Cr` : `${(val / 100000).toFixed(0)}L`}`}
              />
              <Tooltip
                cursor={{ fill: "rgba(255, 255, 255, 0.02)" }}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#f8fafc'
                }}
                formatter={(value) => [`₹${value.toLocaleString()}`, "Total Cleared Spend"]}
              />
              <Bar
                dataKey="spend"
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1.5 bg-[#111827] p-1.5 rounded-lg border border-slate-800 w-fit">
        {["ALL", "HIGH", "MEDIUM", "LOW"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 ${
              filter === f
                ? "bg-slate-800 text-white border border-slate-700 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
            }`}
          >
            {f === "ALL"
              ? `All (${vendors.length})`
              : `${f} (${vendors.filter(v => v.risk_level === f).length})`
            }
          </button>
        ))}
      </div>

      {/* Vendor Cards Grid with Accordion Transition */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((vendor, i) => {
          const isExpanded = selected?.vendor === vendor.vendor;
          return (
            <div
              key={i}
              onClick={() => setSelected(isExpanded ? null : vendor)}
              className={`bg-[#111827]/80 backdrop-blur border rounded-xl p-5 cursor-pointer transition-all duration-200 shadow-sm hover:-translate-y-0.5 ${
                isExpanded 
                  ? 'border-blue-500/50 ring-1 ring-blue-500/20' 
                  : 'border-slate-800 hover:border-slate-700/90'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-slate-100 font-semibold text-sm">{vendor.vendor}</h3>
                  <p className="text-slate-500 text-xs mt-0.5 font-mono">
                    {vendor.transaction_count} cleared transaction(s)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${riskBadge(vendor.risk_level)}`}>
                    {vendor.risk_level}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 transition-transform duration-200" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 transition-transform duration-200" />
                  )}
                </div>
              </div>

              {/* Key Stats in Mini-Containers */}
              <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-2.5">
                  <p className="text-slate-500 text-[11px]">Total Paid</p>
                  <p className="text-slate-200 font-mono font-semibold text-xs mt-0.5">
                    ₹{vendor.total_paid.toLocaleString()}
                  </p>
                </div>
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-2.5">
                  <p className="text-slate-500 text-[11px]">Avg Transaction</p>
                  <p className="text-slate-200 font-mono font-semibold text-xs mt-0.5">
                    ₹{vendor.average_transaction.toLocaleString()}
                  </p>
                </div>
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-2.5">
                  <p className="text-slate-500 text-[11px]">Round Number %</p>
                  <p className={`font-mono font-semibold text-xs mt-0.5 ${
                    vendor.round_number_percentage > 50 ? 'text-rose-400' : 'text-slate-300'
                  }`}>
                    {vendor.round_number_percentage}%
                  </p>
                </div>
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-2.5">
                  <p className="text-slate-500 text-[11px]">Weekend Txns %</p>
                  <p className={`font-mono font-semibold text-xs mt-0.5 ${
                    vendor.weekend_transaction_percentage > 30 ? 'text-rose-400' : 'text-slate-300'
                  }`}>
                    {vendor.weekend_transaction_percentage}%
                  </p>
                </div>
              </div>

              {/* Risk Score Progress Bar with Smooth Interpolation */}
              <div className="flex items-center gap-3 pt-1">
                <span className="text-slate-500 text-[11px] font-medium">Risk Score</span>
                <div className="flex-1 bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${riskBarColor(vendor.risk_level)}`}
                    style={{ width: `${vendor.risk_score}%` }}
                  />
                </div>
                <span className="text-slate-300 text-xs font-mono font-semibold">
                  {vendor.risk_score}/100
                </span>
              </div>

              {/* Animated Detail Drawer */}
              {isExpanded && (
                <div className="mt-4 pt-3.5 border-t border-slate-800/80 text-xs space-y-1.5 animate-fade-up">
                  <p className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider mb-2">
                    Detected Risk Indicators:
                  </p>
                  {vendor.transaction_count <= 2 && (
                    <div className="flex items-center gap-2 text-rose-300 bg-red-500/10 px-2.5 py-1.5 rounded border border-red-500/20">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>Low volume profile: Only {vendor.transaction_count} lifetime transaction(s)</span>
                    </div>
                  )}
                  {vendor.round_number_percentage > 50 && (
                    <div className="flex items-center gap-2 text-rose-300 bg-red-500/10 px-2.5 py-1.5 rounded border border-red-500/20">
                      <Layers className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>High round-number incidence: {vendor.round_number_percentage}% of total billings</span>
                    </div>
                  )}
                  {vendor.weekend_transaction_percentage > 30 && (
                    <div className="flex items-center gap-2 text-rose-300 bg-red-500/10 px-2.5 py-1.5 rounded border border-red-500/20">
                      <Calendar className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>Off-hours execution: {vendor.weekend_transaction_percentage}% booked on weekends</span>
                    </div>
                  )}
                  {vendor.risk_score < 30 && (
                    <div className="flex items-center gap-2 text-emerald-300 bg-emerald-500/10 px-2.5 py-1.5 rounded border border-emerald-500/20">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>No critical deviation vectors detected; operational profile conforms.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}