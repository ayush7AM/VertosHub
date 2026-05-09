"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import type { Profile, Booking, Service } from "@/types";
import {
  BookOpen,
  CalendarCheck,
  Star,
  TrendingUp,
  Plus,
  ArrowRight,
  Users,
  IndianRupee,
  Clock,
  CheckCircle2,
} from "lucide-react";

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    activeBookings: 0,
    completedBookings: 0,
    totalEarned: 0,
    avgRating: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      setProfile(profileData);

      // Fetch recent bookings (as student or guide)
      const { data: bookingData } = await supabase
        .from("bookings")
        .select("*, service:services(*), student:profiles!bookings_student_id_fkey(*), guide:profiles!bookings_guide_id_fkey(*)")
        .or(`student_id.eq.${user.id},guide_id.eq.${user.id}`)
        .order("created_at", { ascending: false })
        .limit(5);
      setBookings(bookingData || []);

      // Fetch services if guide
      if (profileData?.is_guide) {
        const { data: serviceData } = await supabase
          .from("services")
          .select("*")
          .eq("guide_id", user.id);
        setServices(serviceData || []);
      }

      // Calculate stats
      const { data: allBookings } = await supabase
        .from("bookings")
        .select("status, amount")
        .or(`student_id.eq.${user.id},guide_id.eq.${user.id}`);

      const { data: reviews } = await supabase
        .from("reviews")
        .select("rating")
        .eq("reviewee_id", user.id);

      if (allBookings) {
        const completed = allBookings.filter((b) => b.status === "completed");
        const active = allBookings.filter(
          (b) => b.status === "pending" || b.status === "accepted"
        );
        setStats({
          totalBookings: allBookings.length,
          activeBookings: active.length,
          completedBookings: completed.length,
          totalEarned: completed.reduce((s, b) => s + b.amount, 0),
          avgRating: reviews?.length
            ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
            : 0,
        });
      }

      setLoading(false);
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <div className="spinner spinner-lg" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <h1
          style={{
            fontSize: "1.8rem",
            fontWeight: 800,
            color: "white",
            marginBottom: "4px",
          }}
        >
          Welcome back, {profile?.full_name?.split(" ")[0]} 👋
        </h1>
        <p style={{ color: "#71717a", fontSize: "0.95rem" }}>
          Here&apos;s what&apos;s happening with your VertosHub account
        </p>
      </div>

      {/* Stats Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "16px",
          marginBottom: "32px",
        }}
      >
        <div className="stat-card">
          <div
            style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(99, 102, 241, 0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CalendarCheck size={20} color="#818cf8" />
            </div>
            <span style={{ fontSize: "0.82rem", color: "#71717a", fontWeight: 500 }}>
              Total Bookings
            </span>
          </div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "white" }}>
            {stats.totalBookings}
          </div>
        </div>

        <div className="stat-card">
          <div
            style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(234, 179, 8, 0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Clock size={20} color="#facc15" />
            </div>
            <span style={{ fontSize: "0.82rem", color: "#71717a", fontWeight: 500 }}>
              Active
            </span>
          </div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "white" }}>
            {stats.activeBookings}
          </div>
        </div>

        <div className="stat-card">
          <div
            style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}
          >
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "rgba(34, 197, 94, 0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CheckCircle2 size={20} color="#4ade80" />
            </div>
            <span style={{ fontSize: "0.82rem", color: "#71717a", fontWeight: 500 }}>
              Completed
            </span>
          </div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "white" }}>
            {stats.completedBookings}
          </div>
        </div>

        {profile?.is_guide && (
          <div className="stat-card">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "12px",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  background: "rgba(99, 102, 241, 0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Star size={20} color="#f59e0b" />
              </div>
              <span style={{ fontSize: "0.82rem", color: "#71717a", fontWeight: 500 }}>
                Avg Rating
              </span>
            </div>
            <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "white" }}>
              {stats.avgRating ? stats.avgRating.toFixed(1) : "—"}
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "16px",
          marginBottom: "32px",
        }}
      >
        <Link href="/explore" style={{ textDecoration: "none" }}>
          <div
            className="glass-card card-hover"
            style={{
              padding: "24px",
              display: "flex",
              alignItems: "center",
              gap: "16px",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "12px",
                background: "linear-gradient(135deg, #6366f1, #4f46e5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Users size={22} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: "white", marginBottom: "4px" }}>
                Find a Guide
              </div>
              <div style={{ fontSize: "0.82rem", color: "#71717a" }}>
                Browse available guides for your subjects
              </div>
            </div>
            <ArrowRight size={18} color="#52525b" style={{ marginLeft: "auto" }} />
          </div>
        </Link>

        {profile?.is_guide ? (
          <Link href="/profile" style={{ textDecoration: "none" }}>
            <div
              className="glass-card card-hover"
              style={{
                padding: "24px",
                display: "flex",
                alignItems: "center",
                gap: "16px",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #22c55e, #16a34a)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Plus size={22} color="white" />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: "white", marginBottom: "4px" }}>
                  Manage Services
                </div>
                <div style={{ fontSize: "0.82rem", color: "#71717a" }}>
                  Add or edit your offered services
                </div>
              </div>
              <ArrowRight size={18} color="#52525b" style={{ marginLeft: "auto" }} />
            </div>
          </Link>
        ) : (
          <Link href="/settings" style={{ textDecoration: "none" }}>
            <div
              className="glass-card card-hover"
              style={{
                padding: "24px",
                display: "flex",
                alignItems: "center",
                gap: "16px",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #f59e0b, #d97706)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <TrendingUp size={22} color="white" />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: "white", marginBottom: "4px" }}>
                  Become a Guide
                </div>
                <div style={{ fontSize: "0.82rem", color: "#71717a" }}>
                  Start earning by helping fellow students
                </div>
              </div>
              <ArrowRight size={18} color="#52525b" style={{ marginLeft: "auto" }} />
            </div>
          </Link>
        )}
      </div>

      {/* Recent Bookings */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "white" }}>
            Recent Bookings
          </h2>
          <Link
            href="/bookings"
            style={{
              color: "#818cf8",
              fontSize: "0.85rem",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            View all →
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div
            className="glass-card"
            style={{
              padding: "48px",
              textAlign: "center",
            }}
          >
            <CalendarCheck
              size={40}
              color="#3f3f46"
              style={{ margin: "0 auto 16px" }}
            />
            <p style={{ color: "#71717a", marginBottom: "16px" }}>
              No bookings yet. Start by exploring available guides!
            </p>
            <Link href="/explore">
              <button className="btn-primary" style={{ padding: "10px 24px" }}>
                Explore Guides
                <ArrowRight size={16} />
              </button>
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="glass-card-light"
                style={{
                  padding: "16px 20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      color: "white",
                      fontSize: "0.9rem",
                      marginBottom: "4px",
                    }}
                  >
                    {booking.service?.title || "Service"}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#71717a" }}>
                    {booking.student_id === profile?.id
                      ? `Guide: ${booking.guide?.full_name || "—"}`
                      : `Student: ${booking.student?.full_name || "—"}`}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span
                    className={`badge ${
                      booking.status === "completed"
                        ? "badge-green"
                        : booking.status === "pending"
                          ? "badge-yellow"
                          : booking.status === "cancelled"
                            ? "badge-red"
                            : "badge-brand"
                    }`}
                  >
                    {booking.status}
                  </span>
                  <span
                    style={{
                      fontWeight: 700,
                      color: "white",
                      fontSize: "0.9rem",
                    }}
                  >
                    {formatCurrency(booking.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
