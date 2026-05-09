"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, getInitials } from "@/lib/utils";
import type { Profile, Service, Review } from "@/types";
import { SERVICE_CATEGORIES } from "@/types";
import { Star, ArrowLeft, BookOpen, Calendar, Send, CheckCircle2, AlertTriangle, GraduationCap } from "lucide-react";

export default function GuideProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [guide, setGuide] = useState<Profile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const [bookingService, setBookingService] = useState<string | null>(null);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: g } = await supabase.from("profiles").select("*").eq("id", id).single();
      setGuide(g);
      const { data: s } = await supabase.from("services").select("*").eq("guide_id", id).eq("is_active", true);
      setServices(s || []);
      const { data: r } = await supabase.from("reviews").select("*, reviewer:profiles!reviews_reviewer_id_fkey(full_name, course, year)").eq("reviewee_id", id).order("created_at", { ascending: false });
      setReviews(r || []);
      if (r && r.length > 0) setAvgRating(r.reduce((sum, rv) => sum + rv.rating, 0) / r.length);
      setLoading(false);
    };
    load();
  }, [id]);

  const bookSession = async (serviceId: string) => {
    setBookingLoading(true); setError(""); setMessage("");
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }
    if (user.id === id) { setError("You cannot book your own service."); setBookingLoading(false); return; }
    const service = services.find((s) => s.id === serviceId);
    if (!service) return;

    const { error: e } = await supabase.from("bookings").insert({
      student_id: user.id, guide_id: id, service_id: serviceId,
      amount: service.rate, message: bookingMessage.trim() || null,
    });
    if (e) { setError(e.message); } else { setMessage("Booking request sent! The guide will respond soon."); setBookingService(null); setBookingMessage(""); }
    setBookingLoading(false);
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", minHeight: "60vh", alignItems: "center" }}><div className="spinner spinner-lg" /></div>;
  if (!guide) return <div className="glass-card" style={{ padding: "64px", textAlign: "center" }}><p style={{ color: "#71717a" }}>Guide not found.</p></div>;

  return (
    <div style={{ maxWidth: "800px" }}>
      <button className="btn-ghost" onClick={() => router.back()} style={{ marginBottom: "24px", gap: "8px" }}>
        <ArrowLeft size={16} /> Back
      </button>

      {/* Guide Header */}
      <div className="glass-card" style={{ padding: "32px", marginBottom: "24px" }}>
        <div style={{ display: "flex", gap: "20px", alignItems: "flex-start", flexWrap: "wrap" }}>
          <div style={{ width: "72px", height: "72px", borderRadius: "18px", background: "linear-gradient(135deg, #6366f1, #4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", fontWeight: 800, color: "white", flexShrink: 0 }}>
            {getInitials(guide.full_name)}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "white", marginBottom: "4px" }}>{guide.full_name}</h1>
            <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap", marginBottom: "8px" }}>
              <span style={{ fontSize: "0.88rem", color: "#a1a1aa" }}><GraduationCap size={14} style={{ display: "inline", verticalAlign: "-2px" }} /> {guide.course} · Year {guide.year}</span>
              {guide.batch && <span style={{ fontSize: "0.82rem", color: "#71717a" }}>Batch: {guide.batch}</span>}
            </div>
            {avgRating > 0 && (
              <div style={{ display: "flex", gap: "6px", alignItems: "center", marginBottom: "8px" }}>
                {[1, 2, 3, 4, 5].map((s) => <Star key={s} size={16} color={s <= Math.round(avgRating) ? "#f59e0b" : "#3f3f46"} fill={s <= Math.round(avgRating) ? "#f59e0b" : "none"} />)}
                <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "#facc15", marginLeft: "4px" }}>{avgRating.toFixed(1)}</span>
                <span style={{ fontSize: "0.8rem", color: "#52525b" }}>({reviews.length} reviews)</span>
              </div>
            )}
            {guide.bio && <p style={{ fontSize: "0.9rem", color: "#a1a1aa", lineHeight: 1.6 }}>{guide.bio}</p>}
          </div>
        </div>
      </div>

      {/* Services */}
      <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "white", marginBottom: "12px" }}>Services ({services.length})</h2>
      {services.length === 0 ? (
        <div className="glass-card" style={{ padding: "40px", textAlign: "center" }}>
          <p style={{ color: "#71717a" }}>No active services.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "32px" }}>
          {services.map((s) => (
            <div key={s.id} className="glass-card-light" style={{ padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
                <div>
                  <span className="badge badge-brand" style={{ marginBottom: "8px" }}>{SERVICE_CATEGORIES[s.category]}</span>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 700, color: "white", marginBottom: "4px" }}>{s.title}</h3>
                  <p style={{ fontSize: "0.85rem", color: "#a1a1aa", lineHeight: 1.5 }}>{s.description}</p>
                  {s.subject && <div style={{ fontSize: "0.8rem", color: "#71717a", marginTop: "4px" }}>Subject: {s.subject}</div>}
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "white" }}>{formatCurrency(s.rate)}</div>
                  <div style={{ fontSize: "0.78rem", color: "#71717a" }}>/{s.rate_type === "per_hour" ? "hr" : "session"}</div>
                  <button className="btn-primary" style={{ marginTop: "12px", padding: "8px 18px", fontSize: "0.85rem" }} onClick={() => setBookingService(bookingService === s.id ? null : s.id)}>
                    <Calendar size={14} /> Book Now
                  </button>
                </div>
              </div>
              {bookingService === s.id && (
                <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid rgba(63,63,70,0.3)" }}>
                  <textarea className="input-dark" placeholder="Add a message for the guide (optional)..." value={bookingMessage} onChange={(e) => setBookingMessage(e.target.value)} rows={2} style={{ marginBottom: "12px" }} />
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button className="btn-primary" onClick={() => bookSession(s.id)} disabled={bookingLoading} style={{ padding: "10px 20px", fontSize: "0.85rem" }}>
                      {bookingLoading ? <div className="spinner" /> : <><Send size={14} /> Confirm Booking</>}
                    </button>
                    <button className="btn-ghost" onClick={() => setBookingService(null)}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <>
          <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "white", marginBottom: "12px" }}>Reviews ({reviews.length})</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {reviews.map((r) => (
              <div key={r.id} className="glass-card-light" style={{ padding: "16px 20px" }}>
                <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
                  {[1, 2, 3, 4, 5].map((s) => <Star key={s} size={14} color={s <= r.rating ? "#f59e0b" : "#3f3f46"} fill={s <= r.rating ? "#f59e0b" : "none"} />)}
                </div>
                {r.comment && <p style={{ fontSize: "0.88rem", color: "#a1a1aa", lineHeight: 1.5, marginBottom: "6px" }}>{r.comment}</p>}
                <div style={{ fontSize: "0.78rem", color: "#52525b" }}>
                  by {(r.reviewer as any)?.full_name || "Student"} · {(r.reviewer as any)?.course}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {error && <div style={{ marginTop: "16px", padding: "12px", borderRadius: "10px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", display: "flex", gap: "8px", alignItems: "center", fontSize: "0.85rem", color: "#f87171" }}><AlertTriangle size={16} /> {error}</div>}
      {message && <div style={{ marginTop: "16px", padding: "12px", borderRadius: "10px", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", display: "flex", gap: "8px", alignItems: "center", fontSize: "0.85rem", color: "#4ade80" }}><CheckCircle2 size={16} /> {message}</div>}
    </div>
  );
}
