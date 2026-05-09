"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import { ShieldCheck, Users, IndianRupee, CalendarCheck, TrendingUp, BookOpen } from "lucide-react";

export default function AdminPage() {
  const [stats, setStats] = useState({ totalUsers: 0, totalGuides: 0, totalBookings: 0, totalRevenue: 0, totalCommission: 0, completedBookings: 0 });
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { count: userCount } = await supabase.from("profiles").select("*", { count: "exact", head: true });
      const { count: guideCount } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("is_guide", true);
      const { data: bookings } = await supabase.from("bookings").select("status, amount");
      const { data: txns } = await supabase.from("transactions").select("*, booking:bookings(*, student:profiles!bookings_student_id_fkey(full_name), guide:profiles!bookings_guide_id_fkey(full_name))").order("created_at", { ascending: false }).limit(50);

      const completed = bookings?.filter((b) => b.status === "completed") || [];
      const revenue = completed.reduce((s, b) => s + b.amount, 0);
      const commission = Math.round(revenue * 0.025);

      setStats({
        totalUsers: userCount || 0, totalGuides: guideCount || 0,
        totalBookings: bookings?.length || 0, totalRevenue: revenue,
        totalCommission: commission, completedBookings: completed.length,
      });
      setTransactions(txns || []);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div style={{ display: "flex", justifyContent: "center", minHeight: "60vh", alignItems: "center" }}><div className="spinner spinner-lg" /></div>;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "32px" }}>
        <ShieldCheck size={28} color="#facc15" />
        <div>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "white" }}>Admin Dashboard</h1>
          <p style={{ color: "#71717a", fontSize: "0.9rem" }}>Platform overview and commission tracking</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "32px" }}>
        {[
          { icon: Users, color: "#818cf8", bg: "rgba(99,102,241,0.12)", label: "Total Users", value: stats.totalUsers },
          { icon: BookOpen, color: "#4ade80", bg: "rgba(34,197,94,0.12)", label: "Guides", value: stats.totalGuides },
          { icon: CalendarCheck, color: "#facc15", bg: "rgba(234,179,8,0.12)", label: "Bookings", value: stats.totalBookings },
          { icon: IndianRupee, color: "#818cf8", bg: "rgba(99,102,241,0.12)", label: "Revenue", value: formatCurrency(stats.totalRevenue) },
          { icon: TrendingUp, color: "#4ade80", bg: "rgba(34,197,94,0.12)", label: "Your Commission (2.5%)", value: formatCurrency(stats.totalCommission) },
          { icon: CalendarCheck, color: "#facc15", bg: "rgba(234,179,8,0.12)", label: "Completed", value: stats.completedBookings },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
              <div style={{ width: "36px", height: "36px", borderRadius: "10px", background: s.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <s.icon size={18} color={s.color} />
              </div>
              <span style={{ fontSize: "0.78rem", color: "#71717a", fontWeight: 500 }}>{s.label}</span>
            </div>
            <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "white" }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Transactions */}
      <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "white", marginBottom: "12px" }}>Recent Transactions</h2>
      {transactions.length === 0 ? (
        <div className="glass-card" style={{ padding: "48px", textAlign: "center" }}>
          <p style={{ color: "#71717a" }}>No transactions yet.</p>
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(63,63,70,0.3)" }}>
                {["Student", "Guide", "Amount", "Commission", "Status", "Date"].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "0.78rem", fontWeight: 600, color: "#71717a", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} style={{ borderBottom: "1px solid rgba(63,63,70,0.15)" }}>
                  <td style={{ padding: "12px 16px", fontSize: "0.88rem", color: "#e4e4e7" }}>{t.booking?.student?.full_name || "—"}</td>
                  <td style={{ padding: "12px 16px", fontSize: "0.88rem", color: "#e4e4e7" }}>{t.booking?.guide?.full_name || "—"}</td>
                  <td style={{ padding: "12px 16px", fontSize: "0.88rem", fontWeight: 700, color: "white" }}>{formatCurrency(t.total)}</td>
                  <td style={{ padding: "12px 16px", fontSize: "0.88rem", color: "#4ade80", fontWeight: 600 }}>{formatCurrency(t.admin_commission)}</td>
                  <td style={{ padding: "12px 16px" }}><span className={`badge ${t.status === "captured" ? "badge-green" : t.status === "failed" ? "badge-red" : "badge-yellow"}`}>{t.status}</span></td>
                  <td style={{ padding: "12px 16px", fontSize: "0.82rem", color: "#71717a" }}>{new Date(t.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
