import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import type { Json } from "@/integrations/supabase/types";

export type Lang = "en" | "nl" | "sw" | "de";

export interface Prefs {
  lang: Lang;
  largeText: boolean;
  highContrast: boolean;
  voiceAutoRead: boolean;
  simpleMode: boolean;
}

export interface BookingDraft {
  department?: { id: string; label: string; icon: string };
  date?: string;
  time?: string;
  doctor?: string;
  location?: string;
  preparationNeeded?: boolean;
}

type BoolMap = Record<string, boolean>;

interface PortalStateContextValue {
  loading: boolean;
  preferences: Prefs;
  bookingDraft: BookingDraft;
  checklistDone: BoolMap;
  understoodNotifications: BoolMap;
  lastRoute: string;
  lastAction: string;
  setPreferences: (patch: Partial<Prefs>) => void;
  setBookingDraft: (patch: Partial<BookingDraft>) => void;
  resetBookingDraft: () => void;
  setChecklistDone: (patch: BoolMap) => void;
  setUnderstoodNotifications: (patch: BoolMap) => void;
  recordActivity: (route: string, action: string) => void;
  refresh: () => Promise<void>;
}

export const defaultPrefs: Prefs = {
  lang: "en",
  largeText: false,
  highContrast: false,
  voiceAutoRead: false,
  simpleMode: false,
};

const LOCAL_KEY = "zas-portal-state";
const PortalStateContext = createContext<PortalStateContextValue | null>(null);

function asRecord(value: Json | null | undefined) {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function readLocal() {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function PortalStateProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [preferences, setPrefsState] = useState<Prefs>(defaultPrefs);
  const [bookingDraft, setDraftState] = useState<BookingDraft>({});
  const [checklistDone, setChecklistState] = useState<BoolMap>({});
  const [understoodNotifications, setUnderstoodState] = useState<BoolMap>({});
  const [lastRoute, setLastRoute] = useState("/");
  const [lastAction, setLastAction] = useState("Started portal");

  const writeLocal = useCallback(
    (patch: Partial<{ preferences: Prefs; bookingDraft: BookingDraft; checklistDone: BoolMap; understoodNotifications: BoolMap; lastRoute: string; lastAction: string }>) => {
      if (typeof window === "undefined") return;
      const current = readLocal();
      localStorage.setItem(LOCAL_KEY, JSON.stringify({ ...current, ...patch }));
    },
    [],
  );

  const saveRemote = useCallback(
    async (patch: Record<string, Json | string>) => {
      if (!user) return;
      await supabase.from("user_portal_state").upsert(
        {
          user_id: user.id,
          ...patch,
        },
        { onConflict: "user_id" },
      );
    },
    [user],
  );

  const refresh = useCallback(async () => {
    const local = readLocal();
    if (local.preferences) setPrefsState({ ...defaultPrefs, ...local.preferences });
    if (local.bookingDraft) setDraftState(local.bookingDraft);
    if (local.checklistDone) setChecklistState(local.checklistDone);
    if (local.understoodNotifications) setUnderstoodState(local.understoodNotifications);
    if (local.lastRoute) setLastRoute(local.lastRoute);
    if (local.lastAction) setLastAction(local.lastAction);

    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("user_portal_state")
      .select("preferences, booking_draft, checklist_done, understood_notifications, last_route, last_action")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!error && data) {
      const nextPrefs = { ...defaultPrefs, ...asRecord(data.preferences) } as Prefs;
      const nextDraft = asRecord(data.booking_draft) as BookingDraft;
      const nextChecklist = asRecord(data.checklist_done) as BoolMap;
      const nextUnderstood = asRecord(data.understood_notifications) as BoolMap;
      setPrefsState(nextPrefs);
      setDraftState(nextDraft);
      setChecklistState(nextChecklist);
      setUnderstoodState(nextUnderstood);
      setLastRoute(data.last_route || "/");
      setLastAction(data.last_action || "Started portal");
      writeLocal({
        preferences: nextPrefs,
        bookingDraft: nextDraft,
        checklistDone: nextChecklist,
        understoodNotifications: nextUnderstood,
        lastRoute: data.last_route || "/",
        lastAction: data.last_action || "Started portal",
      });
    } else {
      await saveRemote({
        preferences: preferences as unknown as Json,
        booking_draft: bookingDraft as unknown as Json,
        checklist_done: checklistDone as unknown as Json,
        understood_notifications: understoodNotifications as unknown as Json,
        last_route: lastRoute,
        last_action: lastAction,
      });
    }
    setLoading(false);
  }, [bookingDraft, checklistDone, lastAction, lastRoute, preferences, saveRemote, understoodNotifications, user, writeLocal]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setPreferences = useCallback(
    (patch: Partial<Prefs>) => {
      setPrefsState((current) => {
        const next = { ...current, ...patch };
        writeLocal({ preferences: next });
        void saveRemote({ preferences: next as unknown as Json });
        if (patch.lang && user) {
          void supabase.from("profiles").upsert({ user_id: user.id, preferred_language: patch.lang }, { onConflict: "user_id" });
        }
        return next;
      });
    },
    [saveRemote, user, writeLocal],
  );

  const setBookingDraft = useCallback(
    (patch: Partial<BookingDraft>) => {
      setDraftState((current) => {
        const next = { ...current, ...patch };
        writeLocal({ bookingDraft: next });
        void saveRemote({ booking_draft: next as unknown as Json });
        return next;
      });
    },
    [saveRemote, writeLocal],
  );

  const resetBookingDraft = useCallback(() => {
    setDraftState({});
    writeLocal({ bookingDraft: {} });
    void saveRemote({ booking_draft: {} });
  }, [saveRemote, writeLocal]);

  const setChecklistDone = useCallback(
    (patch: BoolMap) => {
      setChecklistState((current) => {
        const next = { ...current, ...patch };
        writeLocal({ checklistDone: next });
        void saveRemote({ checklist_done: next as unknown as Json });
        return next;
      });
    },
    [saveRemote, writeLocal],
  );

  const setUnderstoodNotifications = useCallback(
    (patch: BoolMap) => {
      setUnderstoodState((current) => {
        const next = { ...current, ...patch };
        writeLocal({ understoodNotifications: next });
        void saveRemote({ understood_notifications: next as unknown as Json });
        return next;
      });
    },
    [saveRemote, writeLocal],
  );

  const recordActivity = useCallback(
    (route: string, action: string) => {
      setLastRoute(route);
      setLastAction(action);
      writeLocal({ lastRoute: route, lastAction: action });
      void saveRemote({ last_route: route, last_action: action });
    },
    [saveRemote, writeLocal],
  );

  const value = useMemo<PortalStateContextValue>(
    () => ({
      loading,
      preferences,
      bookingDraft,
      checklistDone,
      understoodNotifications,
      lastRoute,
      lastAction,
      setPreferences,
      setBookingDraft,
      resetBookingDraft,
      setChecklistDone,
      setUnderstoodNotifications,
      recordActivity,
      refresh,
    }),
    [
      bookingDraft,
      checklistDone,
      lastAction,
      lastRoute,
      loading,
      preferences,
      recordActivity,
      refresh,
      resetBookingDraft,
      setBookingDraft,
      setChecklistDone,
      setPreferences,
      setUnderstoodNotifications,
      understoodNotifications,
    ],
  );

  return <PortalStateContext.Provider value={value}>{children}</PortalStateContext.Provider>;
}

export function usePortalState() {
  const ctx = useContext(PortalStateContext);
  if (!ctx) throw new Error("usePortalState must be inside PortalStateProvider");
  return ctx;
}
