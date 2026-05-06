import { createContext, useContext, type ReactNode } from "react";
import { usePortalState, type BookingDraft } from "@/lib/portal-state";

interface Ctx {
  draft: BookingDraft;
  set: (patch: Partial<BookingDraft>) => void;
  reset: () => void;
}

const BookingContext = createContext<Ctx | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const { bookingDraft, setBookingDraft, resetBookingDraft } = usePortalState();
  return (
    <BookingContext.Provider value={{ draft: bookingDraft, set: setBookingDraft, reset: resetBookingDraft }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be inside BookingProvider");
  return ctx;
}

export type { BookingDraft };
