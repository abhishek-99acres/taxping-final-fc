import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search, CheckCircle2, AlertTriangle, Trash2,
  ChevronDown, RefreshCw, FileText, Info
} from "lucide-react";
import api from "../lib/api";

export default function TDSSuggester() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    payment_nature: "",
    payment_amount: "",
    deductee_pan:   "",
    deductee_name:  "",
    period: (() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    })(),
  });
  const [suggestion, setSuggestion] = useState(null);
  const [panInfo, setPanInfo]       = useState(null);
  const [suggesting, setSuggesting] = useState(false);
  const [savedMsg, setSavedMsg]     = useState("");

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  // List saved transactions
  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["tds-transactions"],
    queryFn: () => api.get("/api/tds/transactions").then(r => r.data),
  });

  // TDS Summary for current period
  const { data: summary } = useQuery({
    queryKey: ["tds-summary", form.period],
    queryFn:  () => api.get(`/api/tds/summary/${form.period}`).then(r => r.data),
    enabled:  !!form.period,
  });

  // Get suggestion
  const getSuggestion = async () => {
    if (!form.payment_nature || !form.payment_amount) return;
    setSuggesting(true);
    try {
      const { data } = await api.get("/api/tds/suggest", {
        params: {
          payment_nature: form.payment_nature,
          payment_amount: parseFloat(form.payment_amount),
          deductee_pan:   form.deductee_pan || "",
        },
      });
      setSuggestion(data);
    } catch (e) {
      console.error(e);
    }
    setSuggesting(false);
  };

  // Validate PAN
  const validatePan = async (pan) => {
    if (pan.length !== 10) { setPanInfo(null); return; }
    try {
      const { data } = await api.get(`/api/tds/validate-pan/${pan}`);
      setPanInfo(data);
    } catch { setPanInfo(null); }
  };

  // Save transaction
  const saveTxn = useMutation({
    mutationFn: (data) => api.post("/api/tds/transactions", data),
    onSuccess: () => {
      qc.invalidateQueries(["tds-transactions"]);
      qc.invalidateQueries(["tds-summary"]);
      setSuggestion(null);
      setPanInfo(null);
      setForm(f => ({ ...f, payment_nature: "", payment_amount: "", deductee_pan: "", deductee_name: "" }));
      setSavedMsg("✅ Transaction saved!");
      setTimeout(() => setSavedMsg(""), 3000);
    },
  });

  // Delete transaction
  const deleteTxn = useMutation({
    mutationFn: (id) => api.delete(`/api/tds/transactions/${id}`),
    onSuccess: () => {
      qc.invalidateQueries(["tds-transactions"]);
      qc.invalidateQueries(["tds-summary"]);
    },
  });

  const confidenceConfig = {
    high:   { cls: "text-green-400 bg-green-500/10 border-green-500/20",   label: "High Confidence" },
    medium: { cls: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20", label: "Medium Confidence" },
    low:    { cls: "text-red-400 bg-red-500/10 border-red-500/20",          label: "Low Confidence" },
  };

  const inputCls = "w-full rounded-lg border border-[#1A2E1E] bg-[#080E0A] px-4 py-3 text-sm text-[#E8F5EC] outline-none focus:border-[#00C968] transition placeholder:text-[#3A5040]";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-[Syne] text-xl font-extrabold text-[#E8F5EC]">TDS Section Suggester</h2>
        <p className="mt-1 text-sm text-[#6B8C72]">Describe the payment — get the right TDS section, rate & amount instantly</p>
      </div>

      {/* Summary bar */}
      {summary && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Total Payments",  value: `₹${parseFloat(summary.total_payment||0).toLocaleString("en-IN")}`, cls: "text-[#E8F5EC]" },
            { label: "Total TDS",       value: `₹${parseFloat(summary.total_tds||0).toLocaleString("en-IN")}`,     cls: "text-[#00C968]" },
            { label: "Transactions",    value: summary.total_entries,  cls: "text-[#E8F5EC]" },
            { label: "Deposit Due",     value: summary.deposit_due,    cls: "text-yellow-400" },
          ].map(s => (
            <div key={s.label} className="rounded-xl border border-[#1A2E1E] bg-[#0F1A12] p-4">
              <div className={`font-[Syne] text-lg font-extrabold ${s.cls}`}>{s.value}</div>
              <div className="mt-1 text-xs text-[#6B8C72]">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        {/* ── LEFT: Input Form ── */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#1A2E1E] bg-[#0F1A12] p-5 space-y-4">
            <h3 className="font-[Syne] font-bold text-[#E8F5EC]">Payment Details</h3>

            {/* Period */}
            <div>
              <label className="mb-1.5 block text-xs text-[#6B8C72]">Period</label>
              <input type="month" value={form.period} onChange={set("period")} className={inputCls} />
            </div>

            {/* Deductee */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs text-[#6B8C72]">Deductee Name</label>
                <input value={form.deductee_name} onChange={set("deductee_name")} placeholder="Vendor / Party name" className={inputCls} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-[#6B8C72]">
                  PAN
                  {panInfo && (
                    <span className={`ml-2 text-xs font-medium ${panInfo.valid ? "text-green-400" : "text-red-400"}`}>
                      {panInfo.valid ? `✓ ${panInfo.type}` : "✗ Invalid"}
                    </span>
                  )}
                </label>
                <input
                  value={form.deductee_pan}
                  onChange={e => { set("deductee_pan")(e); validatePan(e.target.value.toUpperCase()); }}
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  className={`${inputCls} font-mono uppercase`}
                />
              </div>
            </div>

            {/* Payment nature */}
            <div>
              <label className="mb-1.5 block text-xs text-[#6B8C72]">
                Payment Nature
                <span className="ml-1 text-[#3A5040]">— describe what you're paying for</span>
              </label>
              <input
                value={form.payment_nature}
                onChange={set("payment_nature")}
                placeholder='e.g. "professional fees to CA", "office rent", "contractor for construction"'
                className={inputCls}
              />
              {/* Quick suggestions */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {["Professional fees", "Office rent", "Contractor work", "Commission", "Technical services", "Salary"].map(s => (
                  <button key={s} onClick={() => setForm(f => ({ ...f, payment_nature: s }))}
                    className="rounded-full border border-[#1A2E1E] px-2.5 py-1 text-xs text-[#6B8C72] transition hover:border-[#00C968]/40 hover:text-[#E8F5EC]">
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="mb-1.5 block text-xs text-[#6B8C72]">Payment Amount (₹)</label>
              <input
                type="number"
                value={form.payment_amount}
                onChange={set("payment_amount")}
                placeholder="100000"
                className={inputCls}
              />
            </div>

            <button
              onClick={getSuggestion}
              disabled={!form.payment_nature || !form.payment_amount || suggesting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#00C968] py-3 text-sm font-semibold text-black transition disabled:bg-[#1A2E1E] disabled:text-[#6B8C72]"
            >
              {suggesting ? <RefreshCw size={14} className="animate-spin" /> : <Search size={14} />}
              {suggesting ? "Analysing..." : "Suggest TDS Section"}
            </button>
          </div>

          {/* ── Suggestion Result ── */}
          {suggestion && (
            <div className="rounded-2xl border border-[#00C968]/30 bg-[#00C968]/5 p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-[#6B8C72]">Suggested Section</div>
                  <div className="font-[Syne] text-3xl font-extrabold text-[#00C968]">Section {suggestion.section}</div>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${confidenceConfig[suggestion.confidence]?.cls}`}>
                  {suggestion.confidence === "high" ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                  {confidenceConfig[suggestion.confidence]?.label}
                </span>
              </div>

              <p className="text-sm text-[#E8F5EC]">{suggestion.description}</p>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "TDS Rate",    value: suggestion.rate },
                  { label: "Threshold",   value: suggestion.threshold },
                  { label: "TDS Amount",  value: `₹${parseFloat(suggestion.tds_amount).toLocaleString("en-IN")}` },
                ].map(s => (
                  <div key={s.label} className="rounded-lg border border-[#1A2E1E] bg-[#080E0A] p-3 text-center">
                    <div className="font-[Syne] text-lg font-bold text-[#E8F5EC]">{s.value}</div>
                    <div className="text-xs text-[#6B8C72]">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* PAN warning */}
              {suggestion.pan_note && (
                <div className="flex items-start gap-2 rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3">
                  <AlertTriangle size={14} className="mt-0.5 shrink-0 text-yellow-400" />
                  <p className="text-xs text-yellow-300">{suggestion.pan_note}</p>
                </div>
              )}

              {/* Matched on */}
              {suggestion.matched_on?.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#6B8C72]">Matched on:</span>
                  {suggestion.matched_on.map(k => (
                    <span key={k} className="rounded-full bg-[#00C968]/10 px-2 py-0.5 text-xs text-[#00C968]">{k}</span>
                  ))}
                </div>
              )}

              {/* Alternatives */}
              {suggestion.alternatives?.length > 0 && (
                <div>
                  <p className="mb-2 text-xs text-[#6B8C72]">Other possible sections:</p>
                  <div className="space-y-2">
                    {suggestion.alternatives.map(alt => (
                      <div key={alt.section} className="flex items-center justify-between rounded-lg border border-[#1A2E1E] bg-[#080E0A] px-3 py-2">
                        <div>
                          <span className="text-sm font-semibold text-[#E8F5EC]">Section {alt.section}</span>
                          <span className="ml-2 text-xs text-[#6B8C72]">{alt.description}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-[#6B8C72]">{alt.rate}</div>
                          <div className="text-xs font-semibold text-[#E8F5EC]">₹{parseFloat(alt.tds_amount).toLocaleString("en-IN")}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Save */}
              <button
                onClick={() => saveTxn.mutate({
                  period:         form.period,
                  deductee_name:  form.deductee_name || "Unknown",
                  deductee_pan:   form.deductee_pan  || "XXXXX0000X",
                  payment_nature: form.payment_nature,
                  payment_amount: form.payment_amount,
                  section_used:   suggestion.section,
                  tds_amount:     suggestion.tds_amount,
                  notes:          `Matched on: ${suggestion.matched_on?.join(", ")}`,
                })}
                disabled={saveTxn.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#00C968] py-3 text-sm font-semibold text-black transition"
              >
                {saveTxn.isPending ? <RefreshCw size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                Save Transaction
              </button>
              {savedMsg && <p className="text-center text-sm text-green-400">{savedMsg}</p>}
            </div>
          )}
        </div>

        {/* ── RIGHT: Saved Transactions ── */}
        <div>
          <div className="rounded-2xl border border-[#1A2E1E] bg-[#0F1A12] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#1A2E1E] px-5 py-4">
              <h3 className="font-[Syne] font-bold text-[#E8F5EC]">Saved Transactions</h3>
              <span className="text-xs text-[#6B8C72]">{transactions.length} total</span>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center p-12">
                <RefreshCw size={20} className="animate-spin text-[#6B8C72]" />
              </div>
            ) : transactions.length === 0 ? (
              <div className="p-12 text-center">
                <FileText size={32} className="mx-auto mb-3 text-[#1A2E1E]" />
                <p className="text-sm text-[#6B8C72]">No transactions yet. Add your first one.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#1A2E1E]">
                {transactions.map(t => (
                  <div key={t.id} className="flex items-start justify-between gap-4 px-5 py-4 hover:bg-[#080E0A]/40 transition">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm text-[#E8F5EC] truncate">{t.deductee_name}</span>
                        <span className="rounded-full border border-[#00C968]/30 bg-[#00C968]/10 px-2 py-0.5 text-xs text-[#00C968] shrink-0">
                          Sec {t.section_used || t.suggested_section}
                        </span>
                        <span className="text-xs text-[#6B8C72] shrink-0">{t.period}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#6B8C72] truncate">{t.payment_nature}</p>
                      <div className="mt-1.5 flex items-center gap-3 text-xs">
                        <span className="text-[#6B8C72]">
                          Payment: <span className="text-[#E8F5EC]">₹{parseFloat(t.payment_amount||0).toLocaleString("en-IN")}</span>
                        </span>
                        <span className="text-[#6B8C72]">
                          TDS: <span className="text-[#00C968] font-semibold">₹{parseFloat(t.tds_amount||0).toLocaleString("en-IN")}</span>
                        </span>
                      </div>
                      <div className="mt-1 font-mono text-xs text-[#3A5040]">{t.deductee_pan}</div>
                    </div>
                    <button onClick={() => deleteTxn.mutate(t.id)}
                      className="shrink-0 rounded-lg p-2 text-[#6B8C72] transition hover:text-red-400">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* By section breakdown */}
            {summary?.by_section && Object.keys(summary.by_section).length > 0 && (
              <div className="border-t border-[#1A2E1E] p-5">
                <h4 className="mb-3 text-xs font-semibold text-[#6B8C72] uppercase tracking-wider">This Month by Section</h4>
                <div className="space-y-2">
                  {Object.entries(summary.by_section).map(([sec, data]) => (
                    <div key={sec} className="flex items-center justify-between rounded-lg border border-[#1A2E1E] bg-[#080E0A] px-3 py-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full border border-[#00C968]/30 bg-[#00C968]/10 px-2 py-0.5 text-xs text-[#00C968]">Sec {sec}</span>
                        <span className="text-xs text-[#6B8C72]">{data.count} txn{data.count > 1 ? "s" : ""}</span>
                      </div>
                      <span className="text-xs font-semibold text-[#00C968]">₹{data.tds.toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* TDS Quick Reference */}
          <div className="mt-4 rounded-2xl border border-[#1A2E1E] bg-[#0F1A12] p-5">
            <div className="flex items-center gap-2 mb-3">
              <Info size={14} className="text-[#00C968]" />
              <h4 className="text-xs font-semibold text-[#6B8C72] uppercase tracking-wider">Quick Reference</h4>
            </div>
            <div className="space-y-1.5">
              {[
                ["194C", "Contractor",        "1-2%",  "₹30K/₹1L"],
                ["194J", "Professional",      "10%",   "₹30K"],
                ["194J", "Technical",         "2%",    "₹30K"],
                ["194I", "Rent",              "10%",   "₹2.4L/yr"],
                ["194H", "Commission",        "5%",    "₹15K"],
                ["194A", "Bank Interest",     "10%",   "₹40K"],
                ["192",  "Salary",            "Slab",  "Exemption limit"],
              ].map(([sec, desc, rate, threshold]) => (
                <div key={`${sec}-${desc}`} className="grid grid-cols-4 gap-2 text-xs">
                  <span className="text-[#00C968] font-mono">{sec}</span>
                  <span className="text-[#E8F5EC] col-span-1">{desc}</span>
                  <span className="text-yellow-400">{rate}</span>
                  <span className="text-[#6B8C72]">{threshold}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
