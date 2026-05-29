import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Upload, RefreshCw, AlertTriangle, CheckCircle2,
  XCircle, Search, ChevronDown, FileText, Trash2
} from "lucide-react";
import api from "../lib/api";

export default function ITCMismatch({ gstins }) {
  const qc = useQueryClient();
  const [selectedGstin, setSelectedGstin] = useState(gstins?.[0]?.id || "");
  const [period, setPeriod] = useState(() => {
    const d = new Date(); d.setMonth(d.getMonth() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [activeTab, setActiveTab] = useState("reconcile");
  const [gstin, setGstin] = useState("");
  const [gstnInfo, setGstnInfo] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const booksRef = useRef(); const gstr2bRef = useRef();

  // Reconciliation result
  const { data: reconcile, isLoading: reconciling, refetch } = useQuery({
    queryKey: ["itc-reconcile", selectedGstin, period],
    queryFn: () => api.get(`/api/itc/reconcile/${selectedGstin}/${period}`).then(r => r.data),
    enabled: false,
  });

  // CSV upload
  const uploadCSV = useMutation({
    mutationFn: ({ file, source }) => {
      const fd = new FormData(); fd.append("file", file);
      return api.post(`/api/itc/upload-csv/${selectedGstin}/${period}/${source}`, fd, {
        headers: { "Content-Type": "multipart/form-data" }
      }).then(r => r.data);
    },
    onSuccess: (data) => {
      alert(`✅ Uploaded ${data.added} entries from ${data.source}${data.errors.length ? `\n⚠️ ${data.errors.length} errors` : ""}`);
    },
  });

  // Delete entries
  const deleteEntries = useMutation({
    mutationFn: (source) => api.delete(`/api/itc/entries/${selectedGstin}/${period}/${source}`),
    onSuccess: () => qc.invalidateQueries(["itc-reconcile"]),
  });

  // GSTIN lookup
  const lookupGstin = async () => {
    if (gstin.length !== 15) return;
    setLookupLoading(true);
    try {
      const { data } = await api.get(`/api/itc/gstin-lookup/${gstin}`);
      setGstnInfo(data);
    } catch { setGstnInfo({ error: "Not found or API unavailable" }); }
    setLookupLoading(false);
  };

  const statusConfig = {
    matched:      { icon: <CheckCircle2 size={14} />, cls: "text-green-400 bg-green-500/10 border-green-500/20",  label: "Matched" },
    mismatch:     { icon: <AlertTriangle size={14} />, cls: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20", label: "Mismatch" },
    missing:      { icon: <XCircle size={14} />,      cls: "text-red-400 bg-red-500/10 border-red-500/20",       label: "Missing in 2B" },
    extra_in_2b:  { icon: <AlertTriangle size={14} />, cls: "text-blue-400 bg-blue-500/10 border-blue-500/20",   label: "Extra in 2B" },
    pending:      { icon: <RefreshCw size={14} />,    cls: "text-[#6B8C72] bg-white/5 border-white/10",         label: "Pending" },
  };

  const tabs = [
    { id: "reconcile", label: "ITC Reconcile" },
    { id: "lookup",    label: "GSTIN Lookup" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-[Syne] text-xl font-extrabold text-[#E8F5EC]">ITC Mismatch Checker</h2>
          <p className="mt-1 text-sm text-[#6B8C72]">Reconcile your Books vs GSTR-2B — find mismatches before they cost you</p>
        </div>
        <div className="flex gap-2">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${activeTab === t.id ? "bg-[#00C968] text-black" : "border border-[#1A2E1E] bg-transparent text-[#6B8C72] hover:text-[#E8F5EC]"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── TAB: GSTIN LOOKUP ── */}
      {activeTab === "lookup" && (
        <div className="rounded-2xl border border-[#1A2E1E] bg-[#0F1A12] p-6">
          <h3 className="mb-4 font-[Syne] font-bold text-[#E8F5EC]">Live GSTIN Lookup</h3>
          <p className="mb-4 text-sm text-[#6B8C72]">Verify supplier GSTIN before recording ITC — fetches real data from GST portal.</p>
          <div className="flex gap-2 mb-6">
            <input value={gstin} onChange={e => setGstin(e.target.value.toUpperCase())}
              placeholder="Enter 15-char GSTIN" maxLength={15}
              className="flex-1 rounded-lg border border-[#1A2E1E] bg-[#080E0A] px-4 py-3 font-mono text-sm text-[#E8F5EC] outline-none focus:border-[#00C968]" />
            <button onClick={lookupGstin} disabled={gstin.length !== 15 || lookupLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-[#00C968] px-5 py-3 text-sm font-semibold text-black transition disabled:bg-[#1A2E1E] disabled:text-[#6B8C72]">
              {lookupLoading ? <RefreshCw size={14} className="animate-spin" /> : <Search size={14} />}
              Lookup
            </button>
          </div>
          {gstnInfo && (
            <div className={`rounded-xl border p-5 ${gstnInfo.error ? "border-red-500/30 bg-red-500/5" : "border-[#00C968]/30 bg-[#00C968]/5"}`}>
              {gstnInfo.error ? (
                <p className="text-sm text-red-400">{gstnInfo.error}</p>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {[
                    ["GSTIN",          gstnInfo.gstin],
                    ["Legal Name",     gstnInfo.legal_name || "—"],
                    ["Trade Name",     gstnInfo.trade_name || "—"],
                    ["State",          gstnInfo.state || "—"],
                    ["Status",         gstnInfo.status || "—"],
                    ["Taxpayer Type",  gstnInfo.taxpayer_type || "—"],
                    ["Reg Date",       gstnInfo.reg_date || "—"],
                    ["Data Source",    gstnInfo.source === "live" ? "🟢 Live GST Portal" : "🟡 Local (API unavailable)"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <div className="text-xs text-[#6B8C72]">{k}</div>
                      <div className="mt-1 text-sm font-medium text-[#E8F5EC]">{v}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── TAB: RECONCILE ── */}
      {activeTab === "reconcile" && (
        <>
          {/* Controls */}
          <div className="rounded-2xl border border-[#1A2E1E] bg-[#0F1A12] p-5">
            <div className="flex flex-wrap gap-4 items-end">
              {/* GSTIN select */}
              <div className="flex-1 min-w-[160px]">
                <label className="mb-1 block text-xs text-[#6B8C72]">GSTIN</label>
                <div className="relative">
                  <select value={selectedGstin} onChange={e => setSelectedGstin(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-[#1A2E1E] bg-[#080E0A] px-4 py-3 text-sm text-[#E8F5EC] outline-none focus:border-[#00C968]">
                    {gstins?.map(g => <option key={g.id} value={g.id}>{g.gstin} {g.business_name ? `— ${g.business_name}` : ""}</option>)}
                  </select>
                  <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#6B8C72]" />
                </div>
              </div>
              {/* Period */}
              <div>
                <label className="mb-1 block text-xs text-[#6B8C72]">Period</label>
                <input type="month" value={period} onChange={e => setPeriod(e.target.value)}
                  className="rounded-lg border border-[#1A2E1E] bg-[#080E0A] px-4 py-3 text-sm text-[#E8F5EC] outline-none focus:border-[#00C968]" />
              </div>
              {/* Upload buttons */}
              <div className="flex gap-2">
                <input type="file" accept=".csv" ref={booksRef} className="hidden"
                  onChange={e => e.target.files[0] && uploadCSV.mutate({ file: e.target.files[0], source: "books" })} />
                <button onClick={() => booksRef.current.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1A2E1E] bg-transparent px-4 py-3 text-sm text-[#6B8C72] transition hover:border-[#00C968]/50 hover:text-[#E8F5EC]">
                  <Upload size={14} /> Books CSV
                </button>
                <input type="file" accept=".csv" ref={gstr2bRef} className="hidden"
                  onChange={e => e.target.files[0] && uploadCSV.mutate({ file: e.target.files[0], source: "gstr2b" })} />
                <button onClick={() => gstr2bRef.current.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1A2E1E] bg-transparent px-4 py-3 text-sm text-[#6B8C72] transition hover:border-[#00C968]/50 hover:text-[#E8F5EC]">
                  <Upload size={14} /> GSTR-2B CSV
                </button>
              </div>
              {/* Run button */}
              <button onClick={() => refetch()} disabled={!selectedGstin || reconciling}
                className="inline-flex items-center gap-2 rounded-lg bg-[#00C968] px-5 py-3 text-sm font-semibold text-black transition disabled:bg-[#1A2E1E] disabled:text-[#6B8C72]">
                {reconciling ? <RefreshCw size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                Run Reconciliation
              </button>
            </div>

            {/* CSV format hint */}
            <div className="mt-4 rounded-lg border border-[#1A2E1E] bg-[#080E0A] p-3">
              <p className="text-xs text-[#6B8C72]">
                <span className="text-[#00C968] font-medium">CSV columns required: </span>
                supplier_gstin, supplier_name, invoice_no, invoice_date, taxable_amt, igst, cgst, sgst
              </p>
            </div>
          </div>

          {/* Results */}
          {reconcile && (
            <>
              {/* Summary cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Books Entries",   value: reconcile.total_books,    color: "text-[#E8F5EC]" },
                  { label: "GSTR-2B Entries", value: reconcile.total_gstr2b,   color: "text-[#E8F5EC]" },
                  { label: "Matched",         value: reconcile.matched,        color: "text-green-400" },
                  { label: "Mismatched",      value: reconcile.mismatched + reconcile.missing_in_2b, color: "text-red-400" },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border border-[#1A2E1E] bg-[#0F1A12] p-4">
                    <div className={`font-[Syne] text-3xl font-extrabold ${s.color}`}>{s.value}</div>
                    <div className="mt-1 text-xs text-[#6B8C72]">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* ITC Amount Summary */}
              <div className="rounded-2xl border border-[#1A2E1E] bg-[#0F1A12] p-5">
                <h3 className="mb-4 font-[Syne] font-bold text-[#E8F5EC]">ITC Amount Summary</h3>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: "Total ITC (Books)",  value: `₹${parseFloat(reconcile.total_itc_books || 0).toLocaleString("en-IN")}`,  cls: "text-[#E8F5EC]" },
                    { label: "Total ITC (GSTR-2B)", value: `₹${parseFloat(reconcile.total_itc_2b || 0).toLocaleString("en-IN")}`,    cls: "text-[#E8F5EC]" },
                    { label: "Net Mismatch",        value: `₹${parseFloat(reconcile.net_mismatch_amt || 0).toLocaleString("en-IN")}`, cls: parseFloat(reconcile.net_mismatch_amt) > 0 ? "text-red-400" : "text-green-400" },
                  ].map(s => (
                    <div key={s.label} className="rounded-xl border border-[#1A2E1E] bg-[#080E0A] p-4 text-center">
                      <div className={`font-[Syne] text-xl font-extrabold ${s.cls}`}>{s.value}</div>
                      <div className="mt-1 text-xs text-[#6B8C72]">{s.label}</div>
                    </div>
                  ))}
                </div>
                {parseFloat(reconcile.net_mismatch_amt) > 0 && (
                  <div className="mt-4 flex items-start gap-2 rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0 text-yellow-400" />
                    <p className="text-xs text-yellow-300">
                      You have a mismatch of <strong>₹{parseFloat(reconcile.net_mismatch_amt).toLocaleString("en-IN")}</strong>.
                      If you claim ITC based on books but GSTR-2B shows less, you may receive a notice. Contact your supplier to correct their GSTR-1.
                    </p>
                  </div>
                )}
              </div>

              {/* Entry Table */}
              <div className="rounded-2xl border border-[#1A2E1E] bg-[#0F1A12] overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#1A2E1E]">
                  <h3 className="font-[Syne] font-bold text-[#E8F5EC]">Invoice Details</h3>
                  <span className="text-xs text-[#6B8C72]">{reconcile.entries?.length} entries</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#080E0A]">
                      <tr>
                        {["Status", "Source", "Supplier GSTIN", "Invoice No", "Date", "Taxable", "IGST", "CGST", "SGST", "Mismatch"].map(h => (
                          <th key={h} className="px-4 py-3 text-left text-xs font-medium text-[#6B8C72]">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1A2E1E]">
                      {reconcile.entries?.map((e, i) => {
                        const sc = statusConfig[e.match_status] || statusConfig.pending;
                        return (
                          <tr key={i} className="hover:bg-[#080E0A]/50 transition">
                            <td className="px-4 py-3">
                              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${sc.cls}`}>
                                {sc.icon}{sc.label}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="rounded px-2 py-0.5 text-xs bg-white/5 text-[#6B8C72]">{e.source}</span>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-[#00C968]">{e.supplier_gstin}</td>
                            <td className="px-4 py-3 font-mono text-xs text-[#E8F5EC]">{e.invoice_no}</td>
                            <td className="px-4 py-3 text-xs text-[#6B8C72]">{e.invoice_date}</td>
                            <td className="px-4 py-3 text-xs text-[#E8F5EC]">₹{parseFloat(e.taxable_amt||0).toLocaleString("en-IN")}</td>
                            <td className="px-4 py-3 text-xs text-[#E8F5EC]">₹{parseFloat(e.igst||0).toLocaleString("en-IN")}</td>
                            <td className="px-4 py-3 text-xs text-[#E8F5EC]">₹{parseFloat(e.cgst||0).toLocaleString("en-IN")}</td>
                            <td className="px-4 py-3 text-xs text-[#E8F5EC]">₹{parseFloat(e.sgst||0).toLocaleString("en-IN")}</td>
                            <td className="px-4 py-3 text-xs font-semibold">
                              {parseFloat(e.mismatch_amt) > 0
                                ? <span className="text-red-400">₹{parseFloat(e.mismatch_amt).toLocaleString("en-IN")}</span>
                                : <span className="text-green-400">—</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {!reconcile && !reconciling && (
            <div className="rounded-2xl border border-dashed border-[#1A2E1E] bg-[#0F1A12] p-12 text-center">
              <FileText size={32} className="mx-auto mb-3 text-[#1A2E1E]" />
              <p className="text-sm text-[#6B8C72]">Upload your Books CSV and GSTR-2B CSV, then click Run Reconciliation</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
