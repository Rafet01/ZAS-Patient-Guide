import { Outlet, createRootRoute, HeadContent, Scripts, Link } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { AuthProvider } from "@/lib/auth";
import { PortalStateProvider } from "@/lib/portal-state";
import { PreferencesProvider } from "@/lib/preferences";
import { BookingProvider } from "@/lib/booking";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-2xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-base text-muted-foreground">
          Don't worry. Let's go back to a safe place.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-14 items-center justify-center rounded-2xl bg-primary px-6 text-base font-semibold text-primary-foreground shadow-card hover:bg-primary/90"
        >
          Go to home
        </Link>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ZAS Patient Portal — Calm, simple care online" },
      {
        name: "description",
        content:
          "Book hospital appointments, get clear preparation steps, and stay informed. Designed for everyone, including older adults.",
      },
      { name: "theme-color", content: "#2E8B7B" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <AuthProvider>
      <PortalStateProvider>
        <PreferencesProvider>
          <BookingProvider>
            <Outlet />
            <Toaster position="top-center" />
          </BookingProvider>
        </PreferencesProvider>
      </PortalStateProvider>
    </AuthProvider>
  );
}
