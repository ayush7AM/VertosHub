"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, getInitials } from "@/lib/utils";
import type { Booking } from "@/types";
import { SERVICE_CATEGORIES } from "@/types";
import { CalendarCheck, CheckCircle2, XCircle, Clock, Star, AlertTriangle, MessageSquare } from "lucide-react";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"all" | "pending" | "accepted" | "completed">("all");
  const [reviewModal, setReviewModal] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const { data } = await supabase.from("bookings")
      .select("*, service:services(*), student:profiles!bookings_student_id_fkey(*), guide:profiles!bookings_guide_id_fkey(*), review:reviews(*)")
      .or(`student_id.eq.${user.id},guide_id.eq.${user.id}`)
      .order("created_at", { ascending: false });
    setBookings(data || []);
    setLoading(false);
  };

  const updateBookingStatus = async (bookingId: string, status: string) => {
    setActionLoading(bookingId);
    const supabase = createClient();
    await supabase.from("bookings").update({ status, updated_at: new Date().toISOString() }).eq("id", bookingId);
    await fetchBookings();
    setActionLoading("");
  };

  const submitReview = async (bookingId: string, revieweeId: string) => {
    setActionLoading(bookingId);
    const supabase = createClient();
    await supabase.from("reviews").insert({
      booking_id: bookingId, reviewer_id: userId, reviewee_id: revieweeId,
      rating: reviewRating, comment: reviewComment.trim() || null,
    });
    setReviewModal(null); setReviewRating(5); setReviewComment("");
    await fetchBookings();
    setActionLoading("");
  };

  const filtered = tab === "all" ? bookings : bookings.filter((b) => b.status === tab);

  if (loading) return <div style={{ display: "flex", justifyContent: "center", minHeight: "60vh", alignItems: "center" }}><div className="spinner spinner-lg" /></div>;

  return (
    <div>
      <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "white", marginBottom: "4px" }}>My Bookings</h1>
      <p style={{ color: "#71717a", marginBottom: "24px" }}>Track all your sessions as student or guide</p>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
        {(["all", "pending", "accepted", "completed"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            style={{ padding: "8px 18px", borderRadius: "10px", fontSize: "0.85rem", fontWeight: 600, border: "none", cursor: "pointer", transition: "all 0.15s",
              background: tab === t ? "rgba(99,102,241,0.15)" : "rgba(63,63,70,0.2)",
              color: tab === t ? "#818cf8" : "#71717a",
            }}>
            {t.charAt(0).toUpperCase() + t.slice(1)} {t !== "all" && `(${bookings.filter((b) => b.status === t).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: "64px", textAlign: "center" }}>
          <CalendarCheck size={48} color="#3f3f46" style={{ margin: "0 auto 16px" }} />
          <p style={{ color: "#71717a" }}>No bookings found in this category.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {filtered.map((b) => {
            const isGuide = b.guide_id === userId;
            const otherPerson = isGuide ? b.student : b.guide;
            const hasReview = b.review && (Array.isArray(b.review) ? b.review.length > 0 : true);
            return (
              <div key={b.id} className="glass-card" style={{ padding: "24px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                  <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
                    <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "linear-gradient(135deg, #6366f1, #4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", fontWeight: 700, color: "white", flexShrink: 0 }}>
                      {getInitials(otherPerson?.full_name || "?")}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: "white", marginBottom: "2px" }}>{b.service?.title}</div>
                      <div style={{ fontSize: "0.82rem", color: "#71717a", marginBottom: "4px" }}>
                        {isGuide ? "Student" : "Guide"}: {otherPerson?.full_name} · {otherPerson?.course}
                      </div>
                      {b.message && <div style={{ fontSize: "0.82rem", color: "#a1a1aa", display: "flex", gap: "6px", alignItems: "center" }}><MessageSquare size={12} /> {b.message}</div>}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
                    <span className={`badge ${b.status === "completed" ? "badge-green" : b.status === "pending" ? "badge-yellow" : b.status === "cancelled" ? "badge-red" : "badge-brand"}`}>
                      {b.status}
                    </span>
                    <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "white" }}>{formatCurrency(b.amount)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid rgba(63,63,70,0.3)", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {isGuide && b.status === "pending" && (
                    <>
                      <button className="btn-primary" style={{ padding: "8px 16px", fontSize: "0.85rem" }} onClick={() => updateBookingStatus(b.id, "accepted")} disabled={actionLoading === b.id}>
                        {actionLoading === b.id ? <div className="spinner" /> : <><CheckCircle2 size={14} /> Accept</>}
                      </button>
                      <button className="btn-secondary" style={{ padding: "8px 16px", fontSize: "0.85rem", color: "#f87171" }} onClick={() => updateBookingStatus(b.id, "cancelled")}>
                        <XCircle size={14} /> Decline
                      </button>
                    </>
                  )}
                  {isGuide && b.status === "accepted" && (
                    <button className="btn-primary" style={{ padding: "8px 16px", fontSize: "0.85rem" }} onClick={() => updateBookingStatus(b.id, "completed")} disabled={actionLoading === b.id}>
                      <CheckCircle2 size={14} /> Mark Complete
                    </button>
                  )}
                  {!isGuide && b.status === "pending" && (
                    <button className="btn-secondary" style={{ padding: "8px 16px", fontSize: "0.85rem", color: "#f87171" }} onClick={() => updateBookingStatus(b.id, "cancelled")}>
                      <XCircle size={14} /> Cancel
                    </button>
                  )}
                  {b.status === "completed" && !hasReview && (
                    <button className="btn-secondary" style={{ padding: "8px 16px", fontSize: "0.85rem" }} onClick={() => setReviewModal(b.id)}>
                      <Star size={14} /> Leave Review
                    </button>
                  )}
                  {hasReview && <span style={{ fontSize: "0.8rem", color: "#4ade80", display: "flex", alignItems: "center", gap: "4px" }}><CheckCircle2 size={14} /> Reviewed</span>}
                </div>

                {/* Review Modal inline */}
                {reviewModal === b.id && (
                  <div style={{ marginTop: "16px", padding: "20px", borderRadius: "12px", background: "rgba(24,24,27,0.8)", border: "1px solid rgba(63,63,70,0.3)" }}>
                    <h4 style={{ fontWeight: 700, color: "white", marginBottom: "12px" }}>Rate your experience</h4>
                    <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button key={s} onClick={() => setReviewRating(s)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "1.5rem" }}>
                          <Star size={24} color={s <= reviewRating ? "#f59e0b" : "#3f3f46"} fill={s <= reviewRating ? "#f59e0b" : "none"} />
                        </button>
                      ))}
                    </div>
                    <textarea className="input-dark" placeholder="Share your experience (optional)" value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} rows={2} style={{ marginBottom: "12px" }} />
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button className="btn-primary" style={{ padding: "8px 16px", fontSize: "0.85rem" }} onClick={() => submitReview(b.id, isGuide ? b.student_id : b.guide_id)}>Submit</button>
                      <button className="btn-ghost" onClick={() => setReviewModal(null)}>Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
