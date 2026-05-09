"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getInitials } from "@/lib/utils";
import type { Profile } from "@/types";
import {
  GraduationCap,
  LayoutDashboard,
  Search,
  CalendarCheck,
  User,
  Settings,
  LogOut,
  Plus,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/explore", icon: Search, label: "Explore Guides" },
  { href: "/bookings", icon: CalendarCheck, label: "My Bookings" },
  { href: "/profile", icon: User, label: "Profile" },
  { href: "/settings", icon: Settings, label: "Settings" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!data) {
        router.push("/onboarding");
        return;
      }
      setProfile(data);
    };
    fetchProfile();
  }, [router]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* ─── Sidebar (desktop) ─── */}
      <aside
        style={{
          width: "260px",
          background: "rgba(15, 15, 18, 0.95)",
          borderRight: "1px solid rgba(63, 63, 70, 0.3)",
          padding: "24px 16px",
          display: "flex",
          flexDirection: "column",
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 40,
        }}
        className="sidebar-desktop"
      >
        {/* Logo */}
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            textDecoration: "none",
            padding: "0 8px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "10px",
              background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <GraduationCap size={18} color="white" />
          </div>
          <span style={{ fontSize: "1.2rem", fontWeight: 800, color: "white" }}>
            Vertos<span style={{ color: "#818cf8" }}>Hub</span>
          </span>
        </Link>

        {/* Nav */}
        <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "11px 14px",
                  borderRadius: "10px",
                  textDecoration: "none",
                  fontSize: "0.9rem",
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? "white" : "#71717a",
                  background: isActive
                    ? "rgba(99, 102, 241, 0.12)"
                    : "transparent",
                  transition: "all 0.15s ease",
                }}
              >
                <item.icon size={18} color={isActive ? "#818cf8" : "#52525b"} />
                {item.label}
              </Link>
            );
          })}

          {/* Become a Guide CTA */}
          {profile && !profile.is_guide && (
            <Link
              href="/settings"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px 14px",
                borderRadius: "10px",
                marginTop: "12px",
                background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(79,70,229,0.08))",
                border: "1px solid rgba(99, 102, 241, 0.2)",
                textDecoration: "none",
                fontSize: "0.85rem",
                fontWeight: 600,
                color: "#a5b4fc",
              }}
            >
              <Plus size={16} />
              Become a Guide
            </Link>
          )}

          {/* Admin link */}
          {profile?.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL && (
            <Link
              href="/admin"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "11px 14px",
                borderRadius: "10px",
                textDecoration: "none",
                fontSize: "0.9rem",
                fontWeight: pathname === "/admin" ? 600 : 400,
                color: pathname === "/admin" ? "#facc15" : "#71717a",
                background: pathname === "/admin"
                  ? "rgba(234, 179, 8, 0.08)"
                  : "transparent",
                marginTop: "8px",
              }}
            >
              <ShieldCheck
                size={18}
                color={pathname === "/admin" ? "#facc15" : "#52525b"}
              />
              Admin
            </Link>
          )}
        </nav>

        {/* User section */}
        {profile && (
          <div
            style={{
              borderTop: "1px solid rgba(63, 63, 70, 0.3)",
              paddingTop: "16px",
              marginTop: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "8px",
                marginBottom: "8px",
              }}
            >
              <div
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "10px",
                  background: "linear-gradient(135deg, #6366f1, #4f46e5)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "white",
                }}
              >
                {getInitials(profile.full_name)}
              </div>
              <div style={{ overflow: "hidden" }}>
                <div
                  style={{
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    color: "white",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {profile.full_name}
                </div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    color: "#52525b",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {profile.course} · Year {profile.year}
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="btn-ghost"
              style={{
                width: "100%",
                justifyContent: "flex-start",
                gap: "12px",
                color: "#71717a",
              }}
            >
              <LogOut size={16} />
              Log Out
            </button>
          </div>
        )}
      </aside>

      {/* ─── Mobile Header ─── */}
      <div
        className="mobile-header"
        style={{
          display: "none",
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          padding: "12px 16px",
          background: "rgba(9, 9, 11, 0.95)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(63, 63, 70, 0.3)",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Link
          href="/"
          style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}
        >
          <div
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "8px",
              background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <GraduationCap size={16} color="white" />
          </div>
          <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "white" }}>
            Vertos<span style={{ color: "#818cf8" }}>Hub</span>
          </span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{ background: "none", border: "none", color: "#a1a1aa", cursor: "pointer" }}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* ─── Main content ─── */}
      <main
        style={{
          flex: 1,
          marginLeft: "260px",
          padding: "32px",
          minHeight: "100vh",
        }}
        className="main-content"
      >
        {children}
      </main>

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 768px) {
          .sidebar-desktop { display: none !important; }
          .mobile-header { display: flex !important; }
          .main-content { margin-left: 0 !important; padding: 80px 16px 32px !important; }
        }
      `}</style>
    </div>
  );
}
