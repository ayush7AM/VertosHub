"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import type { Profile, Service, ServiceCategory } from "@/types";
import { SERVICE_CATEGORIES } from "@/types";
import { Settings, Plus, Trash2, ToggleLeft, ToggleRight, CheckCircle2, AlertTriangle, Save, Edit } from "lucide-react";

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", category: "course_guidance" as ServiceCategory, subject: "", description: "", rate: 100, rate_type: "per_session" as "per_session" | "per_hour" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => { load(); }, []);

  const load = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }
    const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    setProfile(p);
    if (p?.is_guide) {
      const { data: s } = await supabase.from("services").select("*").eq("guide_id", user.id).order("created_at", { ascending: false });
      setServices(s || []);
    }
    setLoading(false);
  };

  const becomeGuide = async () => {
    setSaving(true); setError("");
    const supabase = createClient();
    const { error: e } = await supabase.from("profiles").update({ is_guide: true }).eq("id", profile?.id);
    if (e) { setError(e.message); setSaving(false); return; }
    setProfile((p) => p ? { ...p, is_guide: true } : null);
    setMessage("You are now a guide! Add your services below.");
    setSaving(false);
  };

  const addService = async () => {
    if (!form.title.trim() || !form.description.trim() || form.rate < 1) { setError("Fill all required fields."); return; }
    setSaving(true); setError("");
    const supabase = createClient();
    const { error: e } = await supabase.from("services").insert({
      guide_id: profile?.id, title: form.title.trim(), category: form.category,
      subject: form.subject.trim() || null, description: form.description.trim(),
      rate: form.rate, rate_type: form.rate_type,
    });
    if (e) { setError(e.message); setSaving(false); return; }
    setForm({ title: "", category: "course_guidance", subject: "", description: "", rate: 100, rate_type: "per_session" });
    setShowForm(false); setMessage("Service added!"); await load(); setSaving(false);
  };

  const toggleService = async (id: string, active: boolean) => {
    const supabase = createClient();
    await supabase.from("services").update({ is_active: !active }).eq("id", id);
    await load();
  };

  const deleteService = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    const supabase = createClient();
    await supabase.from("services").delete().eq("id", id);
    await load();
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", minHeight: "60vh", alignItems: "center" }}><div className="spinner spinner-lg" /></div>;

  return (
    <div>
      <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "white", marginBottom: "4px" }}>Settings</h1>
      <p style={{ color: "#71717a", marginBottom: "32px" }}>Manage your guide status and services</p>

      {!profile?.is_guide ? (
        <div className="glass-card glow-brand-sm" style={{ padding: "40px", textAlign: "center", maxWidth: "500px" }}>
          <div style={{ width: "64px", height: "64px", borderRadius: "16px", background: "linear-gradient(135deg, #6366f1, #4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <Settings size={28} color="white" />
          </div>
          <h2 style={{ fontSize: "1.3rem", fontWeight: 800, color: "white", marginBottom: "8px" }}>Become a Guide</h2>
          <p style={{ color: "#71717a", marginBottom: "24px", fontSize: "0.9rem" }}>Start helping fellow LPU students and earn money for your expertise. Set your own rates.</p>
          <button className="btn-primary" onClick={becomeGuide} disabled={saving} style={{ padding: "14px 32px" }}>
            {saving ? <div className="spinner" /> : "Activate Guide Mode"}
          </button>
        </div>
      ) : (
        <div>
          {/* Services List */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "white" }}>Your Services ({services.length})</h2>
            <button className="btn-primary" onClick={() => setShowForm(!showForm)} style={{ padding: "10px 18px", fontSize: "0.85rem" }}>
              <Plus size={16} /> Add Service
            </button>
          </div>

          {/* Add service form */}
          {showForm && (
            <div className="glass-card" style={{ padding: "24px", marginBottom: "20px" }}>
              <h3 style={{ fontWeight: 700, color: "white", marginBottom: "16px" }}>New Service</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <input className="input-dark" placeholder="Service title (e.g., DSA Help for CSE)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <select className="input-dark" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ServiceCategory })}>
                    {Object.entries(SERVICE_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  <input className="input-dark" placeholder="Subject (optional)" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                </div>
                <textarea className="input-dark" placeholder="Describe what you offer..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", color: "#71717a", marginBottom: "6px" }}>Rate (₹)</label>
                    <input className="input-dark" type="number" min={1} value={form.rate} onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", color: "#71717a", marginBottom: "6px" }}>Type</label>
                    <select className="input-dark" value={form.rate_type} onChange={(e) => setForm({ ...form, rate_type: e.target.value as "per_session" | "per_hour" })}>
                      <option value="per_session">Per Session</option>
                      <option value="per_hour">Per Hour</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button className="btn-primary" onClick={addService} disabled={saving} style={{ padding: "10px 20px", fontSize: "0.85rem" }}>
                    {saving ? <div className="spinner" /> : <><Save size={14} /> Save</>}
                  </button>
                  <button className="btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </div>
            </div>
          )}

          {/* Services */}
          {services.length === 0 ? (
            <div className="glass-card" style={{ padding: "48px", textAlign: "center" }}>
              <p style={{ color: "#71717a" }}>No services yet. Add your first service to start getting bookings!</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {services.map((s) => (
                <div key={s.id} className="glass-card-light" style={{ padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
                  <div>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "4px" }}>
                      <span style={{ fontWeight: 700, color: "white" }}>{s.title}</span>
                      <span className={`badge ${s.is_active ? "badge-green" : "badge-red"}`}>{s.is_active ? "Active" : "Paused"}</span>
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "#71717a" }}>
                      {SERVICE_CATEGORIES[s.category]} {s.subject ? `· ${s.subject}` : ""} · {formatCurrency(s.rate)}/{s.rate_type === "per_hour" ? "hr" : "session"}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button className="btn-ghost" onClick={() => toggleService(s.id, s.is_active)} title={s.is_active ? "Pause" : "Activate"}>
                      {s.is_active ? <ToggleRight size={20} color="#4ade80" /> : <ToggleLeft size={20} color="#71717a" />}
                    </button>
                    <button className="btn-ghost" onClick={() => deleteService(s.id)} style={{ color: "#f87171" }}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {error && <div style={{ marginTop: "16px", padding: "12px", borderRadius: "10px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", display: "flex", gap: "8px", alignItems: "center", fontSize: "0.85rem", color: "#f87171" }}><AlertTriangle size={16} /> {error}</div>}
      {message && <div style={{ marginTop: "16px", padding: "12px", borderRadius: "10px", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", display: "flex", gap: "8px", alignItems: "center", fontSize: "0.85rem", color: "#4ade80" }}><CheckCircle2 size={16} /> {message}</div>}
    </div>
  );
}
