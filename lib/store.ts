import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthUser, UserProfile } from "@/lib/types";

interface AuthState {
    token: string | null;
    user: AuthUser | null;
    profile: UserProfile | null;
    setAuth: (user: AuthUser) => void;
    setProfile: (profile: UserProfile) => void;
    updateBalance: (balance: number) => void;
    logout: () => void;
    hydrate: () => void; // ✅ AJOUT : pour forcer l'hydratation
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            token: null,
            user: null,
            profile: null,

            setAuth: (user) => {
                set({
                    user,
                    token: user.token
                });
                // ✅ Vérification dans localStorage
                console.log("✅ Auth store - Token stocké:", user.token ? "Oui" : "Non");
            },

            setProfile: (profile) => {
                set({ profile });
                console.log("✅ Auth store - Profil mis à jour:", profile?.username);
            },

            updateBalance: (balance) =>
                set((state) => {
                    if (state.profile) {
                        return { profile: { ...state.profile, balance } };
                    }
                    return {};
                }),

            logout: () => {
                set({ token: null, user: null, profile: null });
                // ✅ Nettoyer le localStorage
                localStorage.removeItem("socialboost-auth");
                console.log("🔓 Auth store - Déconnexion");
            },

            hydrate: () => {
                // ✅ Forcer l'hydratation du store
                const stored = localStorage.getItem("socialboost-auth");
                if (stored) {
                    try {
                        const parsed = JSON.parse(stored);
                        if (parsed.state?.token) {
                            console.log("🔄 Auth store - Hydratation avec token");
                            set(parsed.state);
                        }
                    } catch (e) {
                        console.error("❌ Erreur d'hydratation:", e);
                    }
                }
            },
        }),
        {
            name: "socialboost-auth",
            storage: createJSONStorage(() => localStorage),
            // ✅ Permet de persister token, user et profile
            partialize: (state) => ({
                token: state.token,
                user: state.user,
                profile: state.profile,
            }),
        }
    )
);