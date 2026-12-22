import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  useRouterState,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Header, Footer } from "../components/site-chrome";
import { MotionLayer } from "../components/motion-layer";
import { ScrollJourney } from "../components/scroll-journey";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Your Visa Journey — VisaNix" },
      { name: "description", content: "Experience the VisaNix travel journey and explore professional visa facilitation and documentation support." },
      { name: "author", content: "VisaNix" },
      { property: "og:title", content: "Your Visa Journey — VisaNix" },
      { property: "og:description", content: "Experience the VisaNix travel journey and explore professional visa facilitation and documentation support." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
       { rel: "icon", href: "/favicon.ico?v=2" },
       { rel: "icon", href: "/favicon.png?v=2", type: "image/png" },
       { rel: "apple-touch-icon", href: "/apple-touch-icon.png?v=2" },
       { rel: "preconnect", href: "https://fonts.googleapis.com" },
       { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
       { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@400;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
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
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const [mode, setMode] = useState<"pending" | "journey" | "page">("pending");
  const isJourney = useRouterState({ select: state => state.location.pathname === "/" });
  const showJourney = mode === "journey" || (mode === "page" && isJourney);
  const { pathname, hash } = useRouterState({ select: state => ({ pathname: state.location.pathname, hash: state.location.hash }) });

  useEffect(() => {
    let active = true;
    const openEntrance = async () => {
      let entered = false;
      try { entered = window.sessionStorage.getItem("visanix-entered") === "1"; } catch { /* storage unavailable: treat as first visit */ }
      // Deep links to news articles and admin pages open directly, without the intro journey
      const path = router.state.location.pathname;
      const directPage = path.startsWith("/news") || path.startsWith("/admin");
      if (!entered) {
        try { window.sessionStorage.setItem("visanix-entered", "1"); } catch { /* ignored */ }
        if (path !== "/" && !directPage) {
          await router.navigate({ to: "/", replace: true });
        }
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      if (active) setMode(entered || directPage ? "page" : "journey");
    };
    void openEntrance();
    return () => { active = false; };
  }, [router]);

  useEffect(() => {
    if (!hash || mode === "pending") return;
    let tries = 0;
    const timer = window.setInterval(() => {
      const target = document.getElementById(hash);
      tries += 1;
      if (target) { target.scrollIntoView({ behavior: "instant", block: "start" }); window.clearInterval(timer); }
      else if (tries > 20) window.clearInterval(timer);
    }, 120);
    return () => window.clearInterval(timer);
  }, [pathname, hash, mode]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className={mode === "pending" || showJourney ? "site-shell is-journey" : "site-shell"}>
        <Header />
        <MotionLayer />
        <main>{mode === "pending" ? null : showJourney ? <ScrollJourney /> : <Outlet />}</main>
        <Footer />
      </div>
    </QueryClientProvider>
  );
}
