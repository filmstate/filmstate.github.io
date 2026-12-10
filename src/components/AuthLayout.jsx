import React from "react";
import { usePageMeta } from "@/lib/pageMeta";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  // Signing in is not a page to be found in search: it states its own title and
  // stays out of the index, so the home page's metadata never lingers here.
  usePageMeta({
    title: `${title} — FilmState`,
    description: "Sign in to FilmState to keep your watchlist in one place.",
    robots: "noindex, nofollow",
  });

  return (
    <div className="dark min-h-screen flex items-center justify-center bg-background text-foreground px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary mb-4">
            <Icon className="w-7 h-7 text-primary-foreground" aria-hidden="true" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle && <p className="text-muted-foreground mt-2">{subtitle}</p>}
        </div>
        <div className="bg-card rounded-2xl shadow-sm border border-border p-8">
          {children}
        </div>
        {footer && (
          <p className="text-center text-sm text-muted-foreground mt-6">{footer}</p>
        )}
      </div>
    </div>
  );
}