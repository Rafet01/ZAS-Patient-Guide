import { createContext, useContext, useState, ReactNode } from "react";

export interface BookingDraft {
  department?: { id: string; label: string; icon: string };
  date?: string; // ISO date
  time?: string;
  doctor?: string;
  location?: string;
  preparationNeeded?: boolean;
}

interface Ctx {
  draft: BookingDraft;
  set: (patch: Partial<BookingDraft>) => void;
  reset: () => void;
}

const BookingContext = createContext<Ctx | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BookingDraft>({});
  return (
    <BookingContext.Provider
      value={{
        draft,
        set: (patch) => setDraft((d) => ({ ...d, ...patch })),
        reset: () => setDraft({}),
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be inside BookingProvider");
  return ctx;
}
