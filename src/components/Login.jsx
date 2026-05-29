import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuthStore } from "../hooks/useAuth";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login, isLoading } = useAuthStore();
    const navigate = useNavigate();

    const handleSubmit = async () => {
        try {
            await login(email, password);
            navigate("/dashboard");
        } catch (e) {
            setError(e.response?.data?.detail || "Login failed");
        }
    };

    return (
        <div className="min-h-screen bg-[#080E0A] flex items-center justify-center font-sans px-4">
            <div className="w-full max-w-md rounded-[16px] border border-[#1A2E1E] bg-[#0F1A12] p-10">
                <div className="text-center mb-8">
                    <div className="font-[Syne] text-2xl font-extrabold text-[#00C968] mb-2">
                        Tax<span className="text-[#E8F5EC]">Ping</span>
                    </div>
                    <p className="text-sm text-[#6B8C72]">Sign in to your account</p>
                </div>

                <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    type="email"
                    className="mb-3 w-full rounded-[8px] border border-[#1A2E1E] bg-[#0F1A12] px-4 py-3 text-sm text-[#E8F5EC] outline-none"
                />
                <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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
                    {isLoading ? "Signing in..." : "Sign In →"}
                </button>

                <p className="text-center text-sm text-[#6B8C72]">
                    No account? <Link to="/register" className="text-[#00C968]">Create one free</Link>
                </p>
            </div>
        </div>
    );
}
