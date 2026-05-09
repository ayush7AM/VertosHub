"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types";
import { COURSES, YEARS } from "@/types";
import { Save, AlertTriangle, CheckCircle2, Pencil } from "lucide-react";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ full_name: "", reg_no: "", course: "", year: 1, batch: "", bio: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (!data) { router.push("/onboarding"); return; }
      setProfile(data);
      setForm({ full_name: data.full_name, reg_no: data.reg_no, course: data.course, year: data.year, batch: data.batch || "", bio: data.bio || "" });
      setLoading(false);
    };
    load();
  }, [router]);

  const handleSave = async () => {
    setError(""); setMessage(""); setSaving(true);
    try {
      const supabase = createClient();
      const { error: e } = await supabase.from("profiles").update({
        full_name: form.full_name.trim(), course: form.course, year: form.year,
        batch: form.batch.trim() || null, bio: form.bio.trim() || null, updated_at: new Date().toISOString(),
      }).eq("id", profile?.id);
      if (e) throw e;
      setMessage("Profile updated!"); setEditing(false);
    } catch (err: any) { setError(err.message || "Failed to update."); }
    finally { setSaving(false); }
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", minHeight: "60vh", alignItems: "center" }}><div className="spinner spinner-lg" /></div>;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h1 style={{ fontSize: "1.8rem", fontWeight: 800, color: "white", marginBottom: "4px" }}>My Profile</h1>
          <p style={{ color: "#71717a" }}>Manage your personal information</p>
        </div>
        {!editing && <button className="btn-secondary" onClick={() => setEditing(true)}><Pencil size={16} /> Edit</button>}
      </div>

      <div className="glass-card" style={{ padding: "32px", maxWidth: "600px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#a1a1aa", marginBottom: "8px" }}>Email</label>
            <input className="input-dark" value={profile?.email || ""} disabled style={{ opacity: 0.5 }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#a1a1aa", marginBottom: "8px" }}>Full Name</label>
            <input className="input-dark" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} disabled={!editing} style={{ opacity: editing ? 1 : 0.7 }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#a1a1aa", marginBottom: "8px" }}>Registration Number</label>
            <input className="input-dark" value={form.reg_no} disabled style={{ opacity: 0.5 }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: "12px" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#a1a1aa", marginBottom: "8px" }}>Course</label>
              <select className="input-dark" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} disabled={!editing} style={{ opacity: editing ? 1 : 0.7 }}>
                {COURSES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#a1a1aa", marginBottom: "8px" }}>Year</label>
              <select className="input-dark" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} disabled={!editing} style={{ opacity: editing ? 1 : 0.7 }}>
                {YEARS.map((y) => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#a1a1aa", marginBottom: "8px" }}>Batch</label>
            <input className="input-dark" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} disabled={!editing} style={{ opacity: editing ? 1 : 0.7 }} placeholder="e.g. K22EA" />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#a1a1aa", marginBottom: "8px" }}>Bio</label>
            <textarea className="input-dark" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} disabled={!editing} rows={3} style={{ opacity: editing ? 1 : 0.7, resize: "vertical" }} placeholder="Tell others about yourself..." />
          </div>
          <div style={{ padding: "14px 16px", borderRadius: "12px", background: profile?.is_guide ? "rgba(34,197,94,0.08)" : "rgba(63,63,70,0.2)", border: `1px solid ${profile?.is_guide ? "rgba(34,197,94,0.2)" : "rgba(63,63,70,0.3)"}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div><div style={{ fontWeight: 600, color: "white", fontSize: "0.9rem" }}>Guide Status</div><div style={{ fontSize: "0.8rem", color: "#71717a" }}>{profile?.is_guide ? "Active guide" : "Not a guide"}</div></div>
            <span className={`badge ${profile?.is_guide ? "badge-green" : "badge-yellow"}`}>{profile?.is_guide ? "Active" : "Inactive"}</span>
          </div>
          {editing && (
            <div style={{ display: "flex", gap: "12px" }}>
              <button className="btn-primary" onClick={handleSave} disabled={saving} style={{ flex: 1 }}>{saving ? <div className="spinner" /> : <><Save size={16} /> Save</>}</button>
              <button className="btn-secondary" onClick={() => setEditing(false)} style={{ flex: 1 }}>Cancel</button>
            </div>
          )}
        </div>
        {error && <div style={{ marginTop: "16px", padding: "12px", borderRadius: "10px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", display: "flex", gap: "8px", alignItems: "center", fontSize: "0.85rem", color: "#f87171" }}><AlertTriangle size={16} /> {error}</div>}
        {message && <div style={{ marginTop: "16px", padding: "12px", borderRadius: "10px", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", display: "flex", gap: "8px", alignItems: "center", fontSize: "0.85rem", color: "#4ade80" }}><CheckCircle2 size={16} /> {message}</div>}
      </div>
    </div>
  );
}
