"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  clearStaffAccessToken,
  getCurrentStaffProfile,
  getStaffAccessToken,
  StaffAuthError,
  type CurrentStaffProfile,
} from "@/lib/staff-auth-api";

type NavChild = {
  label: string;
  href: string;
  permission?: string;
};

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  permission?: string;
  children?: NavChild[];
};

function HomeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 8.5 10 3l7 5.5V16a1 1 0 0 1-1 1h-3v-5H8v5H5a1 1 0 0 1-1-1V8.5Z" strokeLinejoin="round" />
    </svg>
  );
}

function OrdersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h9A1.5 1.5 0 0 1 16 6.5v8A1.5 1.5 0 0 1 14.5 16h-9A1.5 1.5 0 0 1 4 14.5v-8Z" />
      <path d="M7 3.5h6" strokeLinecap="round" />
      <path d="M7.5 10h5M7.5 12.5h3" strokeLinecap="round" />
    </svg>
  );
}

function ProductsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 6.2 10 3l7 3.2-7 3.2L3 6.2Z" strokeLinejoin="round" />
      <path d="M3 10.2 10 13.4l7-3.2M3 13.8 10 17l7-3.2" strokeLinejoin="round" />
    </svg>
  );
}

function CustomersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="10" cy="7" r="3" />
      <path d="M3.5 17c.7-3 3.3-5 6.5-5s5.8 2 6.5 5" strokeLinecap="round" />
    </svg>
  );
}

function StaffIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M13.5 17c.5-2 2.2-3.5 4.5-3.5M2 17c.7-3 3.3-5 6.5-5s5.8 2 6.5 5" strokeLinecap="round" />
      <circle cx="8.5" cy="7" r="3" />
      <circle cx="15.5" cy="8" r="2" />
    </svg>
  );
}

function AnalyticsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 16V9M10 16V4M16 16v-5" strokeLinecap="round" />
    </svg>
  );
}

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    >
      <path d="m6 8 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" strokeLinecap="round" />
    </svg>
  );
}

function CollapseIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1.5" y="3" width="13" height="10" rx="2" />
      <path d="M5.5 3v10" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 8a4 4 0 1 1 8 0c0 2.5.5 3.5 1.5 4.5h-11C5.5 11.5 6 10.5 6 8Z" strokeLinejoin="round" />
      <path d="M9 15.5a1 1 0 0 0 2 0" strokeLinecap="round" />
    </svg>
  );
}

function SignOutIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M12 7V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2" strokeLinecap="round" />
      <path d="M9 10h8m0 0-2.5-2.5M17 10l-2.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const navigation: NavItem[] = [
  { label: "Home", href: "/staff", icon: <HomeIcon /> },
  {
    label: "Orders",
    href: "/staff/orders",
    icon: <OrdersIcon />,
    permission: "orders.read",
    children: [
      { label: "Drafts", href: "/staff/orders/drafts", permission: "orders.read" },
    ],
  },
  {
    label: "Products",
    href: "/staff/catalogue/products",
    icon: <ProductsIcon />,
    permission: "catalogue.read",
    children: [
      { label: "Collections", href: "/staff/catalogue/collections", permission: "catalogue.read" },
      { label: "Inventory", href: "/staff/inventory", permission: "inventory.read" },
      { label: "Brands", href: "/staff/catalogue/brands", permission: "catalogue.read" },
      { label: "Categories", href: "/staff/catalogue/categories", permission: "catalogue.read" },
    ],
  },
  { label: "Customers", href: "/staff/customers", icon: <CustomersIcon />, permission: "customers.read" },
  {
    label: "Staff",
    href: "/staff/users",
    icon: <StaffIcon />,
    permission: "users.read",
    children: [
      { label: "Roles & Permissions", href: "/staff/roles", permission: "roles.read" },
    ],
  },
  {
    label: "Monitoring",
    href: "/staff/analytics",
    icon: <AnalyticsIcon />,
    permission: "platform.settings.read",
  },
];

function SidebarNavItem({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const childActive =
    item.children?.some(
      (c) => pathname === c.href || pathname.startsWith(`${c.href}/`),
    ) ?? false;

  // The parent item itself is only active if the URL matches the parent and does NOT match a known child
  const isParentActive =
    !childActive &&
    (item.href === "/staff"
      ? pathname === "/staff"
      : pathname === item.href || pathname.startsWith(`${item.href}/`));

  const [expanded, setExpanded] = useState(isParentActive || childActive);
  const hasChildren = !!item.children?.length;

  // Automatically keep section expanded if visiting a child route
  useEffect(() => {
    if (childActive || isParentActive) {
      setExpanded(true);
    }
  }, [childActive, isParentActive]);

  const rowClass = [
    "flex h-9 w-full items-center gap-3 rounded-lg px-2.5",
    "text-[13px] leading-none font-medium tracking-normal",
    "transition-colors",
    isParentActive
      ? "bg-white/[0.12] text-white font-semibold"
      : "text-[#b5b5b5] hover:bg-white/[0.06] hover:text-white",
  ].join(" ");

  const iconBox = "flex h-4 w-4 shrink-0 items-center justify-center";

  if (!hasChildren) {
    return (
      <Link
        href={item.href}
        prefetch={true}
        onClick={onNavigate}
        className={`${rowClass} active:scale-[0.98] transition-transform`}
      >
        <span className={iconBox}>{item.icon}</span>
        <span className="flex-1 truncate">{item.label}</span>
      </Link>
    );
  }

  return (
    <div>
      <div className="relative">
        <Link
          href={item.href}
          prefetch={true}
          onClick={onNavigate}
          className={`${rowClass} active:scale-[0.98] transition-transform`}
        >
          <span className={iconBox}>{item.icon}</span>
          <span className="flex-1 truncate">{item.label}</span>
          <span aria-hidden className="h-4 w-4 shrink-0" />
        </Link>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setExpanded((v) => !v);
          }}
          aria-label={expanded ? "Collapse section" : "Expand section"}
          className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#8f8f8f] hover:bg-white/[0.08] hover:text-white active:scale-90 transition-transform"
        >
          <ChevronDownIcon open={expanded} />
        </button>
      </div>

      {expanded && (
        <div className="mt-0.5 mb-1 space-y-0.5">
          {item.children!.map((child) => {
            const childIsActive =
              pathname === child.href || pathname.startsWith(`${child.href}/`);
            return (
              <Link
                key={child.href}
                href={child.href}
                prefetch={true}
                onClick={onNavigate}
                className={[
                  "ml-[26px] flex h-8 items-center rounded-lg px-2.5",
                  "text-[13px] leading-none",
                  "transition-all active:scale-[0.98]",
                  childIsActive
                    ? "bg-white/[0.08] font-medium text-white"
                    : "text-[#9a9a9a] hover:bg-white/[0.04] hover:text-white",
                ].join(" ")}
              >
                {child.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function StaffShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<CurrentStaffProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isLoginPage = pathname === "/staff/login";

  function loadProfile() {
    const token = getStaffAccessToken();
    if (!token) {
      router.replace("/staff/login");
      return;
    }

    setAuthError(null);
    getCurrentStaffProfile(token)
      .then((p) => {
        setProfile(p);
        setAuthError(null);
        setReady(true);
      })
      .catch((err) => {
        if (err instanceof StaffAuthError && err.status === 401) {
          clearStaffAccessToken();
          router.replace("/staff/login");
          return;
        }
        // Fail CLOSED: never grant permissions if profile verification failed
        setProfile(null);
        setAuthError(
          err instanceof Error
            ? err.message
            : "Unable to verify staff session. Please retry or sign in again.",
        );
        setReady(true);
      });
  }

  useEffect(() => {
    if (isLoginPage) {
      setReady(true);
      return;
    }
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoginPage, router]);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  function logout() {
    clearStaffAccessToken();
    router.replace("/staff/login");
  }

  function hasPermission(code?: string): boolean {
    if (!profile) return false;
    if (!code) return true;
    if (profile.isSuperAdmin || profile.roles.includes("SUPER_ADMIN")) return true;
    return profile.permissions.includes(code);
  }

  // Filter navigation items by active user permissions
  const visibleNavigation: NavItem[] = [];
  for (const item of navigation) {
    if (item.permission && !hasPermission(item.permission)) {
      continue;
    }
    const visibleChildren = item.children
      ? item.children.filter((child) => hasPermission(child.permission))
      : undefined;

    visibleNavigation.push({
      ...item,
      children: visibleChildren,
    });
  }

  // Check URL guard: If user navigated directly to an unauthorized URL, block with friendly access denied UI
  const currentRouteRequires = (() => {
    if (pathname.startsWith("/staff/orders")) return "orders.read";
    if (
      pathname.startsWith("/staff/catalogue/products") ||
      pathname.startsWith("/staff/catalogue/brands") ||
      pathname.startsWith("/staff/catalogue/categories") ||
      pathname.startsWith("/staff/catalogue/collections")
    ) {
      return "catalogue.read";
    }
    if (pathname.startsWith("/staff/inventory")) return "inventory.read";
    if (pathname.startsWith("/staff/customers")) return "customers.read";
    if (pathname.startsWith("/staff/users")) return "users.read";
    if (pathname.startsWith("/staff/roles")) return "roles.read";
    if (pathname.startsWith("/staff/analytics")) return "platform.settings.read";
    return null;
  })();

  const isAccessDenied = Boolean(
    profile && currentRouteRequires && !hasPermission(currentRouteRequires),
  );

  if (isLoginPage) return <>{children}</>;

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-sm text-neutral-500">Verifying staff session…</div>
      </div>
    );
  }

  const roleLabel = profile?.isSuperAdmin
    ? "SUPER ADMIN"
    : profile?.roles?.[0] || "KLARONE STAFF";

  const sidebarContent = (onNavigate?: () => void) => (
    <>
      <div className="flex items-center gap-2.5 px-3 pt-3 pb-3">
        <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md">
          <Image
            src="/logo/icon2.png"
            alt="Klarone Logo"
            width={32}
            height={32}
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] leading-tight font-semibold text-white">
            {roleLabel}
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-[2px] overflow-y-auto px-2 pb-3" aria-label="Staff navigation">
        {visibleNavigation.map((item) => (
          <SidebarNavItem
            key={item.href}
            item={item}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      <div className="border-t border-white/[0.07] p-2">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md">
            <Image
              src="/logo/icon2.png"
              alt="Staff Avatar"
              width={28}
              height={28}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[12px] leading-tight font-medium text-white">
              {profile ? profile.name : "Klarone Staff"}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="mt-1 flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-[13px] leading-none text-[#b5b5b5] transition-colors hover:bg-white/[0.07] hover:text-white"
        >
          <span className="flex h-4 w-4 shrink-0 items-center justify-center">
            <SignOutIcon />
          </span>
          <span className="flex-1 text-left">Sign out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#1c1c1c] md:flex-row">
      {/* Mobile Top Bar (< 768px) */}
      <div className="flex h-13 shrink-0 items-center justify-between border-b border-white/10 bg-[#1c1c1c] px-3 text-white md:hidden">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open staff navigation menu"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#d4d4d4] hover:bg-white/10 hover:text-white"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
        <span className="text-[13px] font-semibold tracking-wide text-white">
          Klarone Staff
        </span>
        <button
          type="button"
          onClick={logout}
          aria-label="Sign out"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#b5b5b5] hover:bg-white/10 hover:text-white"
        >
          <SignOutIcon />
        </button>
      </div>

      {/* Mobile Slide-Over Sidebar Drawer (< 768px) */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-[260px] max-w-[82vw] flex-col bg-[#1c1c1c] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Navigation
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close staff navigation menu"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-300 hover:bg-white/10 hover:text-white"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {sidebarContent(() => setMobileNavOpen(false))}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar (>= 768px) */}
      <aside className="hidden h-screen w-[240px] shrink-0 flex-col bg-[#1c1c1c] text-white md:flex">
        {sidebarContent()}
      </aside>

      <div className="min-w-0 flex-1 overflow-y-auto bg-[#1c1c1c] md:pt-1">
        <main className="min-h-[calc(100vh-4px)] min-w-0 overflow-hidden bg-white md:rounded-tl-2xl">
          {authError || !profile ? (
            <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                </svg>
              </div>
              <h2 className="mt-4 text-base font-bold text-[#1a1a1a]">
                Session Verification Failed
              </h2>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#616161]">
                {authError || "Your staff permissions could not be verified. Access is restricted until your session is confirmed."}
              </p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReady(false);
                    loadProfile();
                  }}
                  className="rounded-lg bg-[#1a1a1a] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#303030]"
                >
                  Retry Verification
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg border border-[#d4d4d4] bg-white px-4 py-2 text-xs font-semibold text-[#303030] hover:bg-[#f7f7f7]"
                >
                  Sign In Again
                </button>
              </div>
            </div>
          ) : isAccessDenied ? (
            <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                </svg>
              </div>
              <h2 className="mt-4 text-base font-bold text-[#1a1a1a]">
                Access Restricted
              </h2>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#616161]">
                Your account ({profile?.roles.join(", ") || "Staff"}) does not have the required <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-[11px] text-red-700">{currentRouteRequires}</code> permission to view this section.
              </p>
              <div className="mt-5 flex gap-2">
                <Link
                  href="/staff"
                  className="rounded-lg bg-[#008060] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#006e52]"
                >
                  Return to Dashboard
                </Link>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}