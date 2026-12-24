"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/tab", label: "Tab" },
  { href: "/hub", label: "Hub" },
  { href: "/vault", label: "Vault" },
  { href: "/profile", label: "Profile" },
  { href: "/login", label: "Login" },
];

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Primary" className="flex flex-wrap gap-1.5">
      {NAV_ITEMS.map((item) => {
        const isActive =
          pathname !== null &&
          (item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`));

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex min-h-10 items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-slate-950 text-white"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveNavLinks() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}

export function TopNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-3xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="inline-flex min-h-10 items-center text-base font-bold tracking-tight text-slate-950"
        >
          LK Debate Suite
        </Link>

        <Suspense fallback={<NavLinks pathname={null} />}>
          <ActiveNavLinks />
        </Suspense>
      </div>
    </header>
  );
}
