"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLogout, useMe } from "@/features/auth/hooks";
import { useTranslation } from "@/features/settings/language-provider";
import { Spinner } from "@/components/ui/card";

const NAV_ITEMS = [
  { href: "/", icon: "M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10", key: "nav.dashboard" },
  { href: "/kasir", icon: "M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z", key: "nav.cashier" },
  { href: "/kas", icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-2M14 13h6v4h-6a2 2 0 110-4z", key: "nav.cash" },
  { href: "/produk", icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4", key: "nav.products" },
  { href: "/penjualan", icon: "M9 17v-6h6v6m-9 4h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z", key: "nav.sales" },
  { href: "/pengaturan", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z", key: "nav.settings" },
];

const ADMIN_NAV = {
  href: "/pengguna",
  icon: "M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87M16 3.13a4 4 0 010 7.75M12 7a4 4 0 11-8 0 4 4 0 018 0z",
  key: "nav.users",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data: user, isLoading } = useMe();
  const logout = useLogout();
  const { t } = useTranslation();

  const navItems = user?.role === "admin" ? [...NAV_ITEMS, ADMIN_NAV] : NAV_ITEMS;

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const sidebar = (
    <>
      <div className="flex items-center gap-2 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-lg font-bold text-white">
          Q
        </span>
        <div>
          <p className="text-base font-bold text-gray-900">Qazir POS</p>
          <p className="text-xs text-gray-500">{t("app.tagline")}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-base font-medium transition ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
              </svg>
              {t(item.key)}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-gray-100 p-4">
        <p className="truncate text-sm font-semibold text-gray-900">{user?.name}</p>
        <p className="mb-3 truncate text-xs capitalize text-gray-500">{user?.role}</p>
        <button
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="min-h-10 w-full rounded-lg px-3 py-1.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          {t("app.logout")}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-gray-200 bg-white lg:flex">
        {sidebar}
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-h-screen flex-col lg:pl-60">
        <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/95 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <button
              onClick={() => setDrawerOpen(true)}
               className="-ml-1 flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-gray-700 transition hover:bg-gray-100"
               aria-label={t("app.openMenu")}
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <span className="text-lg font-bold text-gray-900">Qazir POS</span>
             <button
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-red-600"
            >
              {t("app.logout")}
            </button>
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
