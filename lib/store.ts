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
  /** Re-reads the persisted session (another tab may have signed in or out). */
  hydrate: () => void;
}

type RawRole = string | { name?: string | null } | null | undefined;

/**
 * The API sends the balance as a string ("1250.00") and, depending on the endpoint, roles as names or as
 * { id, name } objects: everything the UI compares or adds up is normalised here, once.
 */
export function normalizeRoles(roles: readonly RawRole[] | null | undefined): string[] {
  return (roles ?? [])
    .map((r) => (typeof r === "string" ? r : r?.name ?? ""))
    .filter((r): r is string => !!r);
}

export function normalizeProfile(raw: UserProfile): UserProfile {
  return {
    ...raw,
    balance: Number(raw.balance) || 0,
    roles: normalizeRoles(raw.roles as readonly RawRole[]),
  };
}

export function isAdmin(profile: Pick<UserProfile, "roles"> | null | undefined): boolean {
  return normalizeRoles(profile?.roles as readonly RawRole[] | undefined).includes("ROLE_ADMIN");
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      profile: null,

      setAuth: (user) => set({ user, token: user.token }),

      setProfile: (profile) => set({ profile: normalizeProfile(profile) }),

      updateBalance: (balance) =>
        set((state) => (state.profile ? { profile: { ...state.profile, balance: Number(balance) || 0 } } : {})),

      logout: () => set({ token: null, user: null, profile: null }),

      hydrate: () => {
        void useAuthStore.persist.rehydrate();
      },
    }),
    {
      name: "socialboost-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ token: state.token, user: state.user, profile: state.profile }),
    }
  )
);
