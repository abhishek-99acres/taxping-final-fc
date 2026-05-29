import { create } from "zustand";
import api from "../lib/api";

export const useAuthStore = create((set) => ({
    user: null,
    token: localStorage.getItem("access_token") || null,
    isLoading: false,

    login: async (email, password) => {
        set({ isLoading: true });
        const form = new URLSearchParams({ username: email, password });
        const { data } = await api.post("/api/auth/login", form, {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });
        localStorage.setItem("access_token", data.access_token);
        set({ token: data.access_token, isLoading: false });
        return data;
    },

    register: async (email, password, full_name, phone) => {
        set({ isLoading: true });
        const { data } = await api.post("/api/auth/register", { email, password, full_name, phone });
        set({ isLoading: false });
        return data;
    },

    fetchMe: async () => {
        const { data } = await api.get("/api/auth/me");
        set({ user: data });
        return data;
    },

    logout: () => {
        localStorage.removeItem("access_token");
        set({ user: null, token: null });
        window.location.href = "/login";
    },
}));
