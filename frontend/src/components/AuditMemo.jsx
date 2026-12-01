import { useState } from "react";
import { 
  FileText, 
  Copy, 
  Check, 
  ShieldAlert, 
  IndianRupee, 
  FileSpreadsheet 
} from "lucide-react";

export default function AuditMemo({ auditData }) {
  const [copied, setCopied] = useState(false);

  if (!auditData) return (
    <div className="text-center text-slate-500 mt-20 py-12 bg-[#111827] rounded-xl border border-slate-800 max-w-lg mx-auto">
      <FileText className="w-10 h-10 mx-auto mb-3 text-slate-600" />
      <p className="text-sm font-medium text-slate-300">No active audit loaded</p>
      <p className="text-xs text-slate-500 mt-1">Upload a ledger file to generate an automated audit memo.</p>
    </div>
  );

  const memo = auditData.audit_memo;
  const summary = auditData.risk_summary;

  const handleCopy = () => {
    navigator.clipboard.writeText(memo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">

      {/* Header */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 flex items-center justify-between shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-400" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Statutory Audit Exception Memorandum
            </h2>
          </div>
          <p className="text-slate-400 text-xs mt-1">
            Standardized exception summary with ISA/CARO cross-references.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all inline-flex items-center gap-1.5 border border-slate-700/60 shadow-sm"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy Memo</span>
            </>
          )}
        </button>
      </div>

      {/* Translucent Executive Risk Banner */}
      <div className="bg-[#111827]/80 backdrop-blur border border-slate-800 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-medium">Evaluation Status:</span>
            <span className="text-slate-100 font-bold font-mono uppercase bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              {summary.overall_risk} Risk
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center px-2.5 py-0.5 rounded border bg-red-500/10 text-[#eb3430] border-red-500/20 font-mono font-medium text-[11px]">
              {summary.high_risk} High
            </div>
            <div className="inline-flex items-center px-2.5 py-0.5 rounded border bg-orange-500/10 text-[#f3792e] border-orange-500/20 font-mono font-medium text-[11px]">
              {summary.medium_risk} Medium
            </div>
            <div className="inline-flex items-center px-2.5 py-0.5 rounded border bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-mono font-medium text-[11px]">
              {summary.low_risk} Low
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Gross Exposure:</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded border bg-sky-500/10 text-sky-300 border-sky-500/20 font-mono font-semibold text-[11px]">
              {summary.exposure_formatted}
            </span>
          </div>
        </div>
      </div>

      {/* Memo Clean Document Presentation */}
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-8 shadow-sm">
        <div className="border-b border-slate-800 pb-4 mb-6 flex items-center justify-between text-xs text-slate-500">
          <span>SOURCE: AI VECTOR SYNTHESIS</span>
          <span>FORMAT: ISA 240 COMPLIANT WORKING PAPER</span>
        </div>

        <pre className="text-slate-300 text-xs whitespace-pre-wrap font-mono leading-relaxed bg-slate-900/60 p-6 rounded-lg border border-slate-800/80">
          {memo}
        </pre>
      </div>
    </div>
  );
}