import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthUser, UserProfile } from "@/lib/types";

interface AuthState {
    token: string | null;
    user: AuthUser | null;
    profile: UserProfile | null;
    isLoading: boolean; // ✅ AJOUTER CETTE LIGNE
    setAuth: (user: AuthUser) => void;
    setProfile: (profile: UserProfile) => void;
    updateBalance: (balance: number) => void;
    logout: () => void;
    hydrate: () => void;
    setLoading: (loading: boolean) => void; // ✅ AJOUTER CETTE LIGNE
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            token: null,
            user: null,
            profile: null,
            isLoading: true, // ✅ AJOUTER CETTE LIGNE (chargement initial)

            setAuth: (user) => {
                set({
                    user,
                    token: user.token,
                    isLoading: false, // ✅ Fin du chargement
                });
                console.log("✅ Auth store - Token stocké:", user.token ? "Oui" : "Non");
            },

            setProfile: (profile) => {
                set({
                    profile,
                    isLoading: false, // ✅ Fin du chargement
                });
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
                set({
                    token: null,
                    user: null,
                    profile: null,
                    isLoading: false, // ✅ Fin du chargement
                });
                localStorage.removeItem("socialboost-auth");
                console.log("🔓 Auth store - Déconnexion");
            },

            hydrate: () => {
                const stored = localStorage.getItem("socialboost-auth");
                if (stored) {
                    try {
                        const parsed = JSON.parse(stored);
                        if (parsed.state?.token) {
                            console.log("🔄 Auth store - Hydratation avec token");
                            set({
                                ...parsed.state,
                                isLoading: false, // ✅ Fin du chargement
                            });
                        } else {
                            set({ isLoading: false }); // ✅ Fin du chargement
                        }
                    } catch (e) {
                        console.error("❌ Erreur d'hydratation:", e);
                        set({ isLoading: false }); // ✅ Fin du chargement
                    }
                } else {
                    set({ isLoading: false }); // ✅ Fin du chargement
                }
            },

            setLoading: (loading: boolean) => set({ isLoading: loading }), // ✅ NOUVEAU
        }),
        {
            name: "socialboost-auth",
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                token: state.token,
                user: state.user,
                profile: state.profile,
                // isLoading n'est pas persisté
            }),
        }
    )
);