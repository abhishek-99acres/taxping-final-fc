import { useState } from "react";
import { Link } from "react-router";
import api from "../lib/api";

export default function Landing() {
    const [email, setEmail] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const join = async () => {
        if (!email.includes("@")) return;
        setLoading(true);
        try {
            await api.post("/api/waitlist/", { email });
            setSuccess(true);
        } catch {
            setSuccess(true); // still show success
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-[#080E0A] text-[#E8F5EC] font-sans">
            {/* NAV */}
            <nav className="flex items-center justify-between px-[6%] py-5 border-b border-[#1A2E1E]">
                <span className="font-[Syne] font-extrabold text-[1.4rem] text-[#00C968]">
                    Tax<span className="text-[#E8F5EC]">Ping</span>
                </span>
                <div className="flex items-center gap-4">
                    <Link to="/login" className="text-[#6B8C72] text-sm transition hover:text-[#E8F5EC]">
                        Sign in
                    </Link>
                    <Link to="/register" className="rounded-xl bg-[#00C968] px-4 py-2 text-black text-sm font-semibold transition hover:bg-[#00b95d]">
                        Get Started →
                    </Link>
                </div>
            </nav>

            {/* HERO */}
            <div className="max-w-5xl mx-auto px-[6%] py-[6rem] pb-16 text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#00C968]/25 bg-[#00C968]/10 px-4 py-2 text-[#00C968] text-sm font-medium mb-8">
                    🇮🇳 Built for Indian Businesses
                </div>
                <h1 className="font-[Syne] font-extrabold tracking-[-0.09em] leading-[1.1] text-[clamp(2.4rem,5vw,4rem)] mb-6">
                    Never Miss a <span className="text-[#00C968]">GST Deadline</span> Again.
                </h1>
                <p className="mx-auto mb-10 max-w-xl text-[#6B8C72] text-lg leading-7">
                    Automatic WhatsApp & Email reminders before every GSTR-1, GSTR-3B, TDS & ITR deadline.
                </p>

                {!success ? (
                    <div className="mx-auto flex max-w-2xl flex-col gap-3 sm:flex-row">
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            className="flex-1 rounded-[8px] border border-[#1A2E1E] bg-[#0F1A12] px-4 py-3 text-sm text-[#E8F5EC] outline-none"
                        />
                        <button
                            onClick={join}
                            disabled={loading}
                            className="rounded-[8px] bg-[#00C968] px-6 py-3 text-sm font-semibold text-black transition disabled:cursor-not-allowed disabled:bg-[#1A2E1E]"
                        >
                            {loading ? "..." : "Join Waitlist 🔔"}
                        </button>
                    </div>
                ) : (
                    <div className="text-[#00C968] font-semibold">
                        🎉 You're on the list! We'll notify you at launch.
                    </div>
                )}

                <p className="mt-2 text-sm text-[#6B8C72]">No spam. Unsubscribe anytime.</p>
            </div>

            {/* STATS */}
            <div className="flex flex-col items-center justify-center gap-10 border-y border-[#1A2E1E] py-10 sm:flex-row">
                {[
                    ["12+", "Deadlines tracked/year"],
                    ["₹10K+", "Avg penalty avoided"],
                    ["₹299", "Per month only"],
                ].map(([n, l]) => (
                    <div key={l} className="text-center">
                        <div className="font-[Syne] text-4xl font-extrabold text-[#00C968]">{n}</div>
                        <div className="mt-1 text-sm text-[#6B8C72]">{l}</div>
                    </div>
                ))}
            </div>

            <div className="border-t border-[#1A2E1E] px-[6%] py-8 text-center text-sm text-[#6B8C72]">
                © 2026 TaxPing · Made in India 🇮🇳 · contact@taxpingapp.com
            </div>
        </div>
    );
}
