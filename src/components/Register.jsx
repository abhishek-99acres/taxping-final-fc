import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuthStore } from "../hooks/useAuth";

export default function Register() {
    const [form, setForm] = useState({ email: "", password: "", full_name: "", phone: "" });
    const [error, setError] = useState("");
    const { register, login, isLoading } = useAuthStore();
    const navigate = useNavigate();

    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    const handleSubmit = async () => {
        try {
            await register(form.email, form.password, form.full_name, form.phone);
            await login(form.email, form.password);
            navigate("/dashboard");
        } catch (e) {
            setError(e.response?.data?.detail || "Registration failed");
        }
    };

    return (
        <div className="min-h-screen bg-[#080E0A] flex items-center justify-center font-sans px-4">
            <div className="w-full max-w-md rounded-[16px] border border-[#1A2E1E] bg-[#0F1A12] p-10">
                <div className="text-center mb-8">
                    <div className="font-[Syne] text-2xl font-extrabold text-[#00C968] mb-2">
                        Tax<span className="text-[#E8F5EC]">Ping</span>
                    </div>
                    <p className="text-sm text-[#6B8C72]">Create your free account</p>
                </div>

                <input
                    value={form.full_name}
                    onChange={set("full_name")}
                    placeholder="Full name"
                    className="mb-3 w-full rounded-[8px] border border-[#1A2E1E] bg-[#0F1A12] px-4 py-3 text-sm text-[#E8F5EC] outline-none"
                />
                <input
                    value={form.email}
                    onChange={set("email")}
                    placeholder="Email address"
                    type="email"
                    className="mb-3 w-full rounded-[8px] border border-[#1A2E1E] bg-[#0F1A12] px-4 py-3 text-sm text-[#E8F5EC] outline-none"
                />
                <input
                    value={form.phone}
                    onChange={set("phone")}
                    placeholder="WhatsApp number (+91...)"
                    className="mb-3 w-full rounded-[8px] border border-[#1A2E1E] bg-[#0F1A12] px-4 py-3 text-sm text-[#E8F5EC] outline-none"
                />
                <input
                    value={form.password}
                    onChange={set("password")}
                    placeholder="Password"
                    type="password"
                    className="mb-3 w-full rounded-[8px] border border-[#1A2E1E] bg-[#0F1A12] px-4 py-3 text-sm text-[#E8F5EC] outline-none"
                />

                {error && <div className="mb-3 text-sm text-red-400">{error}</div>}

                <button
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="mb-4 w-full rounded-[8px] bg-[#00C968] py-3 text-sm font-semibold text-black transition disabled:cursor-not-allowed disabled:bg-[#1A2E1E]"
                >
                    {isLoading ? "Creating account..." : "Get Started Free →"}
                </button>

                <p className="text-center text-sm text-[#6B8C72]">
                    Already have an account? <Link to="/login" className="text-[#00C968]">Sign in</Link>
                </p>
            </div>
        </div>
    );
}
