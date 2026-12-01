import { CalendarDays, AlertTriangle, IndianRupee, Activity, ShieldAlert } from "lucide-react";

export default function FraudHeatmap({ auditData }) {
  if (!auditData) return (
    <div className="text-center text-slate-500 mt-20 py-12 bg-[#111827] rounded-xl border border-slate-800 max-w-lg mx-auto">
      <CalendarDays className="w-10 h-10 mx-auto mb-3 text-slate-600" />
      <p className="text-sm font-medium text-slate-300">No active audit loaded</p>
      <p className="text-xs text-slate-500 mt-1">Upload a ledger with date values to render chronological risk intensity.</p>
    </div>
  );

  const timeline = auditData.patterns?.anomaly_timeline || [];

  if (timeline.length === 0) return (
    <div className="text-center text-slate-500 mt-20 py-12 bg-[#111827] rounded-xl border border-slate-800 max-w-lg mx-auto">
      <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-amber-400" />
      <p className="text-sm font-medium text-slate-200">No Timeline Data Found</p>
      <p className="text-xs text-slate-500 mt-1">Verify that your ledger file contains a recognized standard date column.</p>
    </div>
  );

  // Group by month
  const byMonth = {};
  timeline.forEach(entry => {
    const date = new Date(entry.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!byMonth[monthKey]) byMonth[monthKey] = [];
    byMonth[monthKey].push(entry);
  });

  // Brighter, frosted translucent palette with enhanced luminance
  const getCellStyle = (intensity) => {
    switch (intensity) {
      case 0:
        return {
          backgroundColor: 'rgba(30, 71, 122, 0.28)',
          borderColor: 'rgba(56, 114, 186, 0.45)',
          color: '#cbd5e1',
          boxShadow: 'inset 0 0 4px rgba(30, 71, 122, 0.2)'
        };
      case 1:
        return {
          backgroundColor: 'rgba(30, 140, 85, 0.35)',
          borderColor: 'rgba(52, 211, 153, 0.55)',
          color: '#a7f3d0',
          boxShadow: 'inset 0 0 6px rgba(30, 140, 85, 0.3)'
        };
      case 2:
        return {
          backgroundColor: 'rgba(249, 168, 37, 0.35)',
          borderColor: 'rgba(251, 191, 36, 0.60)',
          color: '#fef08a',
          boxShadow: 'inset 0 0 6px rgba(249, 168, 37, 0.3)'
        };
      case 3:
        return {
          backgroundColor: 'rgba(243, 121, 46, 0.38)',
          borderColor: 'rgba(251, 146, 60, 0.65)',
          color: '#ffedd5',
          boxShadow: 'inset 0 0 6px rgba(243, 121, 46, 0.35)'
        };
      case 4:
        return {
          backgroundColor: 'rgba(235, 52, 48, 0.42)',
          borderColor: 'rgba(248, 113, 113, 0.70)',
          color: '#fee2e2',
          boxShadow: 'inset 0 0 8px rgba(235, 52, 48, 0.4)'
        };
      default:
        return {
          backgroundColor: 'rgba(30, 71, 122, 0.28)',
          borderColor: 'rgba(56, 114, 186, 0.45)',
          color: '#cbd5e1'
        };
    }
  };

  const getRiskLabel = (intensity) => {
    switch (intensity) {
      case 0: return 'Baseline';
      case 1: return 'Low';
      case 2: return 'Medium';
      case 3: return 'High';
      case 4: return 'Critical';
      default: return 'None';
    }
  };

  // Top 5 highest risk days
  const highRiskDays = timeline
    .filter(e => e.risk_intensity >= 3)
    .sort((a, b) => b.total_amount - a.total_amount)
    .slice(0, 5);

  const totalAmount = timeline.reduce((s, e) => s + e.total_amount, 0);
  const totalTxns = timeline.reduce((s, e) => s + e.transaction_count, 0);
  const highRiskCount = timeline.filter(e => e.risk_intensity >= 3).length;

  const metricCards = [
    { 
      label: "Active Days Recorded", 
      value: timeline.length, 
      icon: CalendarDays,
      pillClass: "bg-sky-500/10 text-sky-300 border-sky-500/20",
      iconBox: "text-sky-400 bg-sky-500/10 border-sky-500/20"
    },
    { 
      label: "Transactions Scanned", 
      value: totalTxns.toLocaleString(), 
      icon: Activity,
      pillClass: "bg-sky-500/10 text-sky-300 border-sky-500/20",
      iconBox: "text-sky-400 bg-sky-500/10 border-sky-500/20"
    },
    { 
      label: "High Risk Days", 
      value: highRiskCount, 
      icon: ShieldAlert,
      pillClass: "bg-red-500/10 text-rose-300 border-red-500/20",
      iconBox: "text-rose-400 bg-red-500/10 border-red-500/20"
    },
    { 
      label: "Cumulative Volume", 
      value: `₹${(totalAmount / 100000).toFixed(1)}L`, 
      icon: IndianRupee,
      pillClass: "bg-sky-500/10 text-sky-300 border-sky-500/20",
      iconBox: "text-sky-400 bg-sky-500/10 border-sky-500/20"
    },
  ];

  return (
    <div className="space-y-6">

      {/* Header Explainer */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <CalendarDays className="w-4 h-4 text-blue-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Temporal Fraud & Anomaly Heatmap
          </h2>
        </div>
        <p className="text-slate-400 text-xs leading-relaxed max-w-3xl">
          Visualizing transaction risk density across calendar dates. Elevated or critical clusters reveal month-end spikes, off-hours manual entries, and potential threshold evasion patterns.
        </p>
      </div>

      {/* Metrics in Frosted Translucent Boxes */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metricCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div 
              key={i} 
              className="bg-[#111827]/80 backdrop-blur border border-slate-800/90 rounded-xl p-4 transition-all hover:border-slate-700 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className={`p-2 rounded-lg border ${card.iconBox}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="flex items-baseline">
                <div className={`inline-flex items-center px-3 py-1 rounded-lg border shadow-sm backdrop-blur-sm ${card.pillClass}`}>
                  <span className="text-lg font-bold font-mono tracking-tight leading-none">
                    {card.value}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Brighter Custom Legend */}
      <div className="flex items-center gap-3 bg-[#111827]/90 border border-slate-800 px-4 py-2.5 rounded-lg w-fit text-xs shadow-sm backdrop-blur">
        <span className="text-slate-400 font-medium">Risk Intensity:</span>
        {[0, 1, 2, 3, 4].map((i) => {
          const style = getCellStyle(i);
          return (
            <div key={i} className="flex items-center gap-1.5 ml-1">
              <div
                className="w-3.5 h-3.5 rounded-[3px] border"
                style={{ 
                  backgroundColor: style.backgroundColor,
                  borderColor: style.borderColor,
                  boxShadow: style.boxShadow
                }}
              />
              <span className="text-slate-300 text-[11px] font-medium">{getRiskLabel(i)}</span>
            </div>
          );
        })}
      </div>

      {/* Heatmap Months Container */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
        {Object.entries(byMonth).map(([month, days]) => (
          <div key={month} className="border-b border-slate-800/60 last:border-0 pb-5 last:pb-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
              {new Date(month + '-01').toLocaleString('default', {
                month: 'long', year: 'numeric'
              })}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {days.map((entry, i) => {
                const date = new Date(entry.date);
                const dayNum = date.getDate();
                const cellStyle = getCellStyle(entry.risk_intensity);
                
                return (
                  <div key={i} className="relative group">
                    <div
                      className="w-8 h-8 rounded-[4px] flex items-center justify-center text-xs font-mono font-semibold cursor-pointer transition-all duration-150 hover:scale-110 hover:z-10 shadow-sm border backdrop-blur-sm"
                      style={cellStyle}
                    >
                      {dayNum}
                    </div>

                    {/* Hover Tooltip */}
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 hidden group-hover:block bg-[#0f172a] border border-slate-700 rounded-md p-2.5 text-[11px] w-48 shadow-xl pointer-events-none">
                      <p className="text-slate-200 font-semibold border-b border-slate-800 pb-1 mb-1.5 font-mono">{entry.date}</p>
                      <div className="space-y-1 text-slate-400">
                        <div className="flex justify-between">
                          <span>Transactions:</span>
                          <span className="text-slate-200 font-mono">{entry.transaction_count}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Volume:</span>
                          <span className="text-sky-300 font-mono">₹{entry.total_amount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Risk Tier:</span>
                          <span className="font-semibold" style={{ color: cellStyle.color }}>
                            {getRiskLabel(entry.risk_intensity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Priority Outliers Table */}
      {highRiskDays.length > 0 && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Highest Risk Operational Windows
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900/60 text-slate-400 border-b border-slate-800">
                  <th className="py-3 px-6 font-semibold">Incident Date</th>
                  <th className="py-3 px-6 text-right font-semibold">Transaction Volume</th>
                  <th className="py-3 px-6 text-right font-semibold">Total Cleared Value</th>
                  <th className="py-3 px-6 text-right font-semibold">Severity Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {highRiskDays.map((day, i) => {
                  const dayStyle = getCellStyle(day.risk_intensity);
                  return (
                    <tr key={i} className="hover:bg-slate-850/50 transition-colors">
                      <td className="py-3 px-6 text-slate-200 font-medium font-sans">{day.date}</td>
                      <td className="py-3 px-6 text-right text-slate-300">{day.transaction_count}</td>
                      <td className="py-3 px-6 text-right text-sky-300">₹{day.total_amount.toLocaleString()}</td>
                      <td className="py-3 px-6 text-right font-sans">
                        <span 
                          className="inline-flex items-center text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded border"
                          style={{
                            backgroundColor: dayStyle.backgroundColor,
                            color: dayStyle.color,
                            borderColor: dayStyle.borderColor
                          }}
                        >
                          {getRiskLabel(day.risk_intensity)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}