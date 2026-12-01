import { useState, useEffect } from "react";
import axios from "axios";
import { 
  UploadCloud, 
  FileSpreadsheet, 
  History, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Sparkles
} from "lucide-react";

export default function UploadPanel({
  setAuditData,
  setActiveTab,
  loading,
  setLoading
}) {
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Fetch past audit list from backend on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/history");
      setHistory(res.data.history || []);
    } catch (err) {
      console.error("Failed to load audit history", err);
    }
  };

  const handleFile = async (file) => {
    if (!file) return;
    setFileName(file.name);
    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/analyze",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setAuditData(res.data);
      fetchHistory(); // Refresh history list after new upload
      setActiveTab("overview");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadPastAudit = async (filename) => {
    setError(null);
    setLoadingHistory(filename);
    try {
      const res = await axios.get(`http://127.0.0.1:8000/history/${filename}`);
      setAuditData(res.data);
      setActiveTab("overview");
    } catch (err) {
      setError("Failed to load saved audit report.");
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto my-6 space-y-10">

      {/* Header Section */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Upload Financial Ledger
        </h2>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          Upload any standard Excel or CSV general ledger to initiate automated anomaly detection, forensic Benford tests, and RAG memo compilation.
        </p>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFile(e.dataTransfer.files[0]);
        }}
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-all duration-150 flex flex-col items-center justify-center ${
          dragOver
            ? "border-blue-500 bg-blue-950/20 shadow-lg"
            : "border-slate-800 hover:border-slate-700 bg-[#111827]/80"
        }`}
      >
        <div className="h-14 w-14 rounded-full bg-slate-800/80 border border-slate-700/80 flex items-center justify-center mb-4 text-blue-400 shadow-inner">
          <UploadCloud className="w-7 h-7 stroke-[1.75]" />
        </div>

        <p className="text-base font-medium text-slate-200 mb-1">
          Drag & drop your audit ledger here
        </p>
        <p className="text-xs text-slate-400 mb-6">
          Supports formatted spreadsheets (.xlsx, .xls, .csv) up to 50MB
        </p>

        <label className="cursor-pointer bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-medium px-5 py-2.5 rounded-lg transition-colors inline-flex items-center gap-2 text-xs shadow-sm border border-blue-500/30">
          <FileSpreadsheet className="w-4 h-4" />
          Browse Files
          <input
            type="file"
            className="hidden"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </label>
      </div>

      {/* Loading Progress State */}
      {loading && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-8 text-center max-w-md mx-auto shadow-sm">
          <div className="flex justify-center mb-3">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-200">
            Running Audit Pipeline...
          </p>
          <div className="mt-4 space-y-2 text-xs text-slate-400 font-normal border-t border-slate-800/80 pt-4 text-left">
            <div className="flex items-center gap-2 text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
              <span>Normalizing transaction ledger schema</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
              <span>Checking Benford's Law distribution tolerances</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
              <span>Profiling vendor threshold and weekend clusters</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
              <span>Compiling RAG memo citations (ISA 240 & CARO 2020)</span>
            </div>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 rounded-lg text-xs flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* File confirmation alert */}
      {fileName && !loading && !error && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-4 py-3 rounded-lg text-xs flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Ledger <strong>{fileName}</strong> processed and verified successfully.</span>
        </div>
      )}

      {/* Past Audits Section */}
      {history.length > 0 && (
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-slate-800/80 pb-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <History className="w-4 h-4 text-slate-400" />
              Recent Audits History
            </h3>
            <span className="text-xs text-slate-500">{history.length} logged ledgers</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {history.map((item) => (
              <div
                key={item.id}
                onClick={() => loadPastAudit(item.filename)}
                className="bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700/80 rounded-lg p-3.5 cursor-pointer transition-all flex items-center justify-between group"
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400 shrink-0 group-hover:text-blue-400 transition-colors" />
                    <p className="text-slate-200 font-medium text-xs truncate group-hover:text-white transition-colors">
                      {item.filename}
                    </p>
                  </div>
                  <p className="text-slate-400 text-[11px] mt-1 ml-5">
                    {item.total_flags} Exceptions • Exposure: <span className="font-medium text-slate-300">{item.total_exposure}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border tracking-wide ${
                    item.overall_risk === "HIGH" || item.overall_risk === "CRITICAL"
                      ? "bg-red-500/10 text-red-400 border-red-500/20"
                      : item.overall_risk === "MEDIUM"
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  }`}>
                    {item.overall_risk}
                  </span>

                  {loadingHistory === item.filename ? (
                    <Loader2 className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}