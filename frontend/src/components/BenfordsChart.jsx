import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend, CartesianGrid
} from "recharts";
import { 
  BarChart3, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  ShieldAlert
} from "lucide-react";

export default function BenfordsChart({ auditData }) {
  if (!auditData) return (
    <div className="text-center text-slate-500 mt-20 py-12 bg-[#111827] rounded-xl border border-slate-800 max-w-lg mx-auto">
      <BarChart3 className="w-10 h-10 mx-auto mb-3 text-slate-600" />
      <p className="text-sm font-medium text-slate-300">No active audit loaded</p>
      <p className="text-xs text-slate-500 mt-1">Upload a transaction ledger to test first-digit frequency distributions.</p>
    </div>
  );

  const benfords = auditData.benfords_analysis;

  if (!benfords || benfords.status !== "success") return (
    <div className="text-center text-slate-500 mt-20 py-12 bg-[#111827] rounded-xl border border-slate-800 max-w-lg mx-auto">
      <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-amber-400" />
      <p className="text-sm font-medium text-slate-200">Insufficient Data for Benford's Analysis</p>
      <p className="text-xs text-slate-500 mt-1">Requires a minimum of 100 positive numerical transaction records.</p>
    </div>
  );

  // Build chart data
  const chartData = Object.keys(benfords.expected).map(digit => ({
    digit: `D${digit}`,
    Expected: benfords.expected[digit],
    Actual: benfords.actual[digit],
    deviation: benfords.deviations[digit],
  }));

  const isHighRisk = benfords.risk_level === "HIGH";
  const isMedRisk = benfords.risk_level === "MEDIUM";

  return (
    <div className="space-y-6">

      {/* Forensic Explainer Banner */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Info className="w-4 h-4 text-blue-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Forensic First-Digit Distribution (Benford's Law)
          </h2>
        </div>
        <p className="text-slate-400 text-xs leading-relaxed max-w-3xl">
          Naturally occurring numerical data exhibits a logarithmic decay where digit <strong className="text-slate-200">1</strong> appears ~30.1% of the time, scaling down to <strong className="text-slate-200">9</strong> at ~4.6%. Systematic deviations exceeding analytical tolerances typically signify authorization threshold splitting, automated invoice generation, or manual tampering.
        </p>
      </div>

      {/* Forensic Risk Verdict Card */}
      <div className={`rounded-xl p-6 border shadow-sm ${
        isHighRisk 
          ? "bg-red-950/20 border-red-500/30" 
          : isMedRisk 
          ? "bg-amber-950/20 border-amber-500/30" 
          : "bg-emerald-950/20 border-emerald-500/30"
      }`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                isHighRisk 
                  ? "bg-red-500/20 text-red-400 border-red-500/40" 
                  : isMedRisk 
                  ? "bg-amber-500/20 text-amber-400 border-amber-500/40" 
                  : "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
              }`}>
                {benfords.risk_level} Conformity Risk
              </span>
            </div>
            <p className="text-slate-200 font-medium text-sm mt-2">{benfords.risk_message}</p>
            <p className="text-slate-400 text-xs mt-1">
              Sample Scope: <span className="text-slate-200 font-mono font-medium">{benfords.total_analyzed.toLocaleString()}</span> valid numeric line items
            </p>
          </div>
          <div className="text-right">
            <p className="text-slate-400 text-xs font-medium">Max Digit Variance</p>
            <p className={`text-3xl font-bold font-mono tracking-tight ${
              isHighRisk ? "text-red-400" : isMedRisk ? "text-amber-400" : "text-emerald-400"
            }`}>
              {benfords.max_deviation}%
            </p>
          </div>
        </div>
      </div>

      {/* Main Chart */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6 border-b border-slate-800/80 pb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Expected Benchmark vs. Actual Population
          </h3>
          <span className="text-[11px] text-slate-500">Unit: Percentage of Total Population (%)</span>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" />
              <XAxis 
                dataKey="digit" 
                stroke="#64748b" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false} 
                unit="%" 
              />
              <Tooltip
                cursor={{ fill: "rgba(255, 255, 255, 0.02)" }}
                contentStyle={{ 
                  backgroundColor: "#0f172a", 
                  border: "1px solid #334155", 
                  borderRadius: "6px",
                  fontSize: "12px",
                  color: "#f8fafc"
                }}
                formatter={(value) => [`${value}%`]}
              />
              <Legend 
                wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }} 
              />
              {/* Slate/Muted Blue for Expected; Distinct Corporate Blue for Actual */}
              <Bar dataKey="Expected" fill="#475569" radius={[4, 4, 0, 0]} maxBarSize={36} />
              <Bar dataKey="Actual" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Suspicious Digits Alert Strip */}
      {Object.keys(benfords.suspicious_digits).length > 0 && (
        <div className="bg-[#111827] border border-red-500/20 rounded-xl p-6 shadow-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-red-400 mb-4 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" />
            Anomalous Digits Exceeding Tolerance
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(benfords.suspicious_digits).map(([digit, deviation]) => (
              <div key={digit} className="bg-red-950/20 border border-red-500/30 rounded-lg p-3 text-center">
                <p className="text-slate-400 text-xs font-medium">Digit Position</p>
                <p className="text-slate-100 text-xl font-bold font-mono my-0.5">{digit}</p>
                <p className="text-red-400 text-xs font-mono font-semibold">
                  {deviation > 0 ? '+' : ''}{deviation}%
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Digit Breakdown Data Table */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-800">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Digit-by-Digit Variance Table
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-800">
                <th className="py-3 px-6 font-semibold">Leading Digit</th>
                <th className="py-3 px-6 text-right font-semibold">Theoretical Expected</th>
                <th className="py-3 px-6 text-right font-semibold">Empirical Actual</th>
                <th className="py-3 px-6 text-right font-semibold">Net Deviation</th>
                <th className="py-3 px-6 text-right font-semibold">Audit Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {chartData.map((row, i) => {
                const isAnomalous = Math.abs(row.deviation) > 5;
                return (
                  <tr key={i} className="hover:bg-slate-850/50 transition-colors">
                    <td className="py-3 px-6 text-slate-200 font-sans font-medium">{row.digit}</td>
                    <td className="py-3 px-6 text-right text-slate-400">{row.Expected}%</td>
                    <td className="py-3 px-6 text-right text-slate-200">{row.Actual}%</td>
                    <td className={`py-3 px-6 text-right font-semibold ${isAnomalous ? 'text-red-400' : 'text-slate-400'}`}>
                      {row.deviation > 0 ? '+' : ''}{row.deviation}%
                    </td>
                    <td className="py-3 px-6 text-right font-sans">
                      {isAnomalous ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-red-400 font-medium bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                          <AlertTriangle className="w-3 h-3" /> Anomaly
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" /> Conforming
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}