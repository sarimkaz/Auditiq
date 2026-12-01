import { useState } from "react";
import { 
  AlertTriangle, 
  CheckCircle2, 
  ArrowUpRight, 
  X, 
  Save, 
  FileText, 
  ShieldAlert
} from "lucide-react";

export default function ExceptionQueue({ auditData }) {
  const [filter, setFilter] = useState("ALL");
  const [notes, setNotes] = useState({});
  const [actions, setActions] = useState({});
  const [noteInput, setNoteInput] = useState({});

  if (!auditData) return (
    <div className="text-center text-slate-500 mt-20 py-12 bg-[#111827] rounded-xl border border-slate-800 max-w-lg mx-auto">
      <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-slate-600" />
      <p className="text-sm font-medium text-slate-300">No active audit loaded</p>
      <p className="text-xs text-slate-500 mt-1">Upload a ledger to populate the review queue.</p>
    </div>
  );

  const flags = auditData.scored_flags || [];

  const filtered = filter === "ALL"
    ? flags
    : flags.filter(f => f.final_risk === filter);

  const reviewed = Object.values(actions).filter(a => a !== null).length;
  const percentComplete = flags.length > 0 ? Math.round((reviewed / flags.length) * 100) : 0;

  const handleAction = (flagId, action) => {
    setActions(prev => ({ ...prev, [flagId]: action }));
  };

  const handleNote = (flagId) => {
    if (noteInput[flagId]?.trim()) {
      setNotes(prev => ({ ...prev, [flagId]: noteInput[flagId] }));
      setNoteInput(prev => ({ ...prev, [flagId]: "" }));
    }
  };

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

  const actionStatusBadge = (action) => {
    switch (action) {
      case "reviewed":
        return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
      case "escalated":
        return "bg-red-500/10 text-rose-300 border border-red-500/20";
      case "dismissed":
        return "bg-slate-800 text-slate-400 border border-slate-700";
      default:
        return "";
    }
  };

  return (
    <div className="space-y-6">

      {/* Header + Review Progress with Animated Track */}
      <div className="bg-[#111827]/80 backdrop-blur border border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Exception Review & Audit Queue
              </h2>
            </div>
            <p className="text-slate-400 text-xs mt-1">
              Verify, escalate to statutory review, or record sign-off memos for flagged outliers.
            </p>
          </div>

          <div className="flex items-baseline gap-3">
            <div className="text-right">
              <span className="text-xs text-slate-500 uppercase tracking-wider font-medium block">
                Workflow Progress
              </span>
              <div className="inline-flex items-center px-3 py-1 rounded-lg border bg-sky-500/10 text-sky-300 border-sky-500/20 mt-1">
                <span className="text-base font-bold font-mono">
                  {reviewed} / {flags.length}
                </span>
                <span className="text-[10px] text-sky-400 ml-1.5 font-medium">({percentComplete}%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Interpolated Progress Bar */}
        <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-800">
          <div
            className="bg-blue-600 h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${percentComplete}%` }}
          />
        </div>
      </div>

      {/* Filter Buttons */}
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
              ? `All (${flags.length})`
              : `${f} (${flags.filter(x => x.final_risk === f).length})`
            }
          </button>
        ))}
      </div>

      {/* Exception Cards with Micro-Transitions */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <div className="text-center text-slate-500 py-12 bg-[#111827] rounded-xl border border-slate-800">
            No exceptions found matching the active filter.
          </div>
        )}

        {filtered.map((flag, i) => {
          const flagId = flag.flag_id || `flag-${i}`;
          const currentAction = actions[flagId];
          const currentNote = notes[flagId];

          return (
            <div
              key={flagId}
              className={`bg-[#111827]/80 backdrop-blur border rounded-xl p-5 transition-all duration-200 shadow-sm ${
                currentAction === 'dismissed'
                  ? 'border-slate-800/60 opacity-45 scale-[0.99]'
                  : 'border-slate-800 hover:border-slate-700/90'
              }`}
            >
              {/* Card Meta Header */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <span className="text-slate-400 text-xs font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {flagId}
                  </span>
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${riskBadge(flag.final_risk)}`}>
                    {flag.final_risk}
                  </span>
                  {currentAction && (
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded transition-all duration-200 ${actionStatusBadge(currentAction)}`}>
                      {currentAction}
                    </span>
                  )}
                </div>
                <span className="text-slate-400 text-xs font-medium">
                  {flag.investigation_priority}
                </span>
              </div>

              {/* Title & Description */}
              <h3 className="text-slate-100 font-semibold text-sm mb-1">{flag.type}</h3>
              <p className="text-slate-400 text-xs leading-relaxed mb-2.5">{flag.description}</p>
              
              <div className="inline-flex items-center gap-1.5 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-md mb-3.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{flag.fraud_indicator}</span>
              </div>

              {/* Risk Score Progress Strip */}
              <div className="flex items-center gap-3 mb-4 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60">
                <span className="text-slate-500 text-xs font-medium">Risk Score:</span>
                <div className="flex-1 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      flag.risk_score >= 75 ? 'bg-[#eb3430]' :
                      flag.risk_score >= 50 ? 'bg-[#f3792e]' : 'bg-[#1e8c55]'
                    }`}
                    style={{ width: `${flag.risk_score}%` }}
                  />
                </div>
                <span className="text-slate-200 text-xs font-mono font-semibold">
                  {flag.risk_score}/100
                </span>
              </div>

              {/* Interactive Action Buttons */}
              <div className="flex flex-wrap gap-2 mb-3">
                <button
                  onClick={() => handleAction(flagId, 'reviewed')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 active:scale-95 ${
                    currentAction === 'reviewed'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-750 hover:text-white border border-slate-700/60'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Mark Reviewed
                </button>
                <button
                  onClick={() => handleAction(flagId, 'escalated')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 active:scale-95 ${
                    currentAction === 'escalated'
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-750 hover:text-white border border-slate-700/60'
                  }`}
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />
                  Escalate
                </button>
                <button
                  onClick={() => handleAction(flagId, 'dismissed')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-150 active:scale-95 ${
                    currentAction === 'dismissed'
                      ? 'bg-slate-700 text-white shadow-sm'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-750 hover:text-white border border-slate-700/60'
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                  Dismiss
                </button>
              </div>

              {/* Note Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Record an auditor sign-off note..."
                  value={noteInput[flagId] || ""}
                  onChange={e => setNoteInput(prev => ({
                    ...prev, [flagId]: e.target.value
                  }))}
                  onKeyDown={e => e.key === "Enter" && handleNote(flagId)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
                <button
                  onClick={() => handleNote(flagId)}
                  disabled={!noteInput[flagId]?.trim()}
                  className="bg-slate-800 hover:bg-slate-750 active:scale-95 disabled:opacity-50 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border border-slate-700/60 inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save
                </button>
              </div>

              {/* Saved Note Entry */}
              {currentNote && (
                <div className="mt-2.5 bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2 text-xs text-sky-200 flex items-start gap-2 animate-fade-up">
                  <FileText className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-sky-300">Auditor Note: </span>
                    <span>{currentNote}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}