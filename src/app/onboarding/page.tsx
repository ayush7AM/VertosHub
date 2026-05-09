"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { COURSES, YEARS } from "@/types";
import {
  GraduationCap,
  User,
  Hash,
  BookOpen,
  Calendar,
  ArrowRight,
  AlertTriangle,
  Sparkles,
} from "lucide-react";

export default function OnboardingPage() {
  const [fullName, setFullName] = useState("");
  const [regNo, setRegNo] = useState("");
  const [course, setCourse] = useState("");
  const [year, setYear] = useState<number>(1);
  const [batch, setBatch] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const router = useRouter();

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      setUserEmail(user.email || "");

      // Check if profile already exists
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .single();

      if (profile) {
        router.push("/dashboard");
      }
    };
    checkUser();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || !regNo.trim() || !course) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("Not authenticated");

      const { error: insertError } = await supabase.from("profiles").insert({
        id: user.id,
        email: user.email,
        full_name: fullName.trim(),
        reg_no: regNo.trim().toUpperCase(),
        course,
        year,
        batch: batch.trim() || null,
        bio: bio.trim() || null,
      });

      if (insertError) {
        if (insertError.code === "23505") {
          throw new Error(
            "A profile with this registration number already exists."
          );
        }
        throw insertError;
      }

      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to create profile. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="animated-bg"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: "520px",
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            textDecoration: "none",
            justifyContent: "center",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <GraduationCap size={22} color="white" />
          </div>
          <span style={{ fontSize: "1.5rem", fontWeight: 800, color: "white" }}>
            Vertos<span style={{ color: "#818cf8" }}>Hub</span>
          </span>
        </Link>

        {/* Card */}
        <div
          className="glass-card glow-brand-sm"
          style={{ padding: "40px 32px" }}
        >
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                background: "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(79,70,229,0.1))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
              }}
            >
              <Sparkles size={26} color="#818cf8" />
            </div>
            <h1
              style={{
                fontSize: "1.5rem",
                fontWeight: 800,
                marginBottom: "8px",
                color: "white",
              }}
            >
              Complete Your Profile
            </h1>
            <p style={{ color: "#71717a", fontSize: "0.88rem" }}>
              Tell us about yourself so others can find you
            </p>
            {userEmail && (
              <p
                style={{
                  color: "#52525b",
                  fontSize: "0.8rem",
                  marginTop: "4px",
                }}
              >
                Signed in as {userEmail}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            {/* Full Name */}
            <div style={{ marginBottom: "18px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#a1a1aa",
                  marginBottom: "8px",
                }}
              >
                Full Name <span style={{ color: "#f87171" }}>*</span>
              </label>
              <div style={{ position: "relative" }}>
                <User
                  size={18}
                  color="#52525b"
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                />
                <input
                  type="text"
                  className="input-dark"
                  placeholder="Ayush Kumar"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  style={{ paddingLeft: "42px" }}
                  required
                  id="onboard-name"
                />
              </div>
            </div>

            {/* Registration Number */}
            <div style={{ marginBottom: "18px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#a1a1aa",
                  marginBottom: "8px",
                }}
              >
                Registration Number <span style={{ color: "#f87171" }}>*</span>
              </label>
              <div style={{ position: "relative" }}>
                <Hash
                  size={18}
                  color="#52525b"
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                />
                <input
                  type="text"
                  className="input-dark"
                  placeholder="12345678"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  style={{ paddingLeft: "42px" }}
                  required
                  id="onboard-reg"
                />
              </div>
            </div>

            {/* Course + Year row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 120px",
                gap: "12px",
                marginBottom: "18px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: "#a1a1aa",
                    marginBottom: "8px",
                  }}
                >
                  Course <span style={{ color: "#f87171" }}>*</span>
                </label>
                <select
                  className="input-dark"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  required
                  id="onboard-course"
                  style={{ cursor: "pointer" }}
                >
                  <option value="">Select course</option>
                  {COURSES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: "#a1a1aa",
                    marginBottom: "8px",
                  }}
                >
                  Year <span style={{ color: "#f87171" }}>*</span>
                </label>
                <select
                  className="input-dark"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  required
                  id="onboard-year"
                  style={{ cursor: "pointer" }}
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Batch */}
            <div style={{ marginBottom: "18px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#a1a1aa",
                  marginBottom: "8px",
                }}
              >
                Batch / Section{" "}
                <span style={{ color: "#52525b", fontWeight: 400 }}>
                  (optional)
                </span>
              </label>
              <input
                type="text"
                className="input-dark"
                placeholder="e.g. K22EA"
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                id="onboard-batch"
              />
            </div>

            {/* Bio */}
            <div style={{ marginBottom: "24px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#a1a1aa",
                  marginBottom: "8px",
                }}
              >
                Bio{" "}
                <span style={{ color: "#52525b", fontWeight: 400 }}>
                  (optional)
                </span>
              </label>
              <textarea
                className="input-dark"
                placeholder="Tell others about yourself, your skills, interests..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                id="onboard-bio"
                style={{ resize: "vertical" }}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: "100%", padding: "14px" }}
              disabled={loading}
            >
              {loading ? (
                <div className="spinner" />
              ) : (
                <>
                  Complete Setup
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {error && (
            <div
              style={{
                marginTop: "16px",
                padding: "12px 14px",
                borderRadius: "10px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.2)",
                display: "flex",
                gap: "8px",
                alignItems: "center",
                fontSize: "0.85rem",
                color: "#f87171",
              }}
            >
              <AlertTriangle size={16} />
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
