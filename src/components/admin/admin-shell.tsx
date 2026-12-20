"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  Car,
  Compass,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Settings,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { signOut } from "firebase/auth";
import { ADMIN_UNAUTHORIZED_EVENT } from "@/lib/admin-fetch";
import { getFirebaseClientAuth } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Wordmark } from "@/components/layout/wordmark";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/enquiries", label: "Enquiries & Bookings", icon: MessageSquareText },
  { href: "/admin/fleet", label: "Fleet & Vehicles", icon: Car },
  { href: "/admin/tours", label: "Tours & Routes", icon: Compass },
  { href: "/admin/services", label: "Services", icon: Briefcase },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/drivers", label: "Drivers", icon: UserCheck },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

function AdminNavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Admin sidebar navigation">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-foreground/80 hover:bg-secondary hover:text-primary"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onUnauthorized = () => {
      router.push("/admin/login");
      router.refresh();
    };
    window.addEventListener(ADMIN_UNAUTHORIZED_EVENT, onUnauthorized);
    return () =>
      window.removeEventListener(ADMIN_UNAUTHORIZED_EVENT, onUnauthorized);
  }, [router]);

  async function handleLogout() {
    try {
      const auth = getFirebaseClientAuth();
      if (auth) await signOut(auth);
      await fetch("/api/admin/session", { method: "DELETE" });
      toast.success("Signed out");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out cleanly");
    }
  }

  return (
    <div className="min-h-screen flex bg-muted/40">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-border bg-card p-5 sticky top-0 h-screen">
        <div className="space-y-6">
          <div className="pb-4 border-b border-border">
            <Wordmark href="/admin" />
            <p className="text-[11px] font-semibold text-accent uppercase tracking-wider mt-2">
              Admin Console
            </p>
          </div>
          <AdminNavLinks pathname={pathname} />
        </div>

        <div className="space-y-3 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground truncate" title={adminEmail}>
            Signed in: <strong className="text-foreground">{adminEmail}</strong>
          </p>
          <div className="flex flex-col gap-2">
            <Button asChild variant="outline" size="sm" className="w-full justify-start">
              <Link href="/" target="_blank">
                <ExternalLink className="h-3.5 w-3.5" />
                View Live Site
              </Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="w-full justify-start text-destructive hover:text-destructive hover:bg-red-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 h-16 bg-card/95 backdrop-blur-md border-b border-border px-4 flex items-center justify-between">
          <Wordmark href="/admin" />
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Open admin menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="justify-between">
                <div className="space-y-5">
                  <SheetTitle className="sr-only">Admin Menu</SheetTitle>
                  <div className="pb-4 border-b border-border">
                    <Wordmark href="/admin" />
                  </div>
                  <AdminNavLinks
                    pathname={pathname}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </div>
                <div className="pt-4 border-t border-border space-y-2">
                  <p className="text-xs text-muted-foreground truncate">{adminEmail}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    className="w-full text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
