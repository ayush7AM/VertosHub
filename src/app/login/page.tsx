"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isLPUEmail } from "@/lib/utils";
import {
  GraduationCap,
  Mail,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Info,
} from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!isLPUEmail(email)) {
      setError("Only @lpu.in email addresses are allowed.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: email.toLowerCase(),
        options: {
          shouldCreateUser: true,
        },
      });

      if (error) throw error;

      setStep("otp");
      setMessage("OTP sent! Check your email inbox (and spam folder).");
    } catch (err: any) {
      setError(err.message || "Failed to send OTP. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.toLowerCase(),
        token: otp,
        type: "email",
      });

      if (error) throw error;

      // Check if profile exists
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", data.user?.id)
        .single();

      if (profile) {
        router.push("/dashboard");
      } else {
        router.push("/onboarding");
      }
    } catch (err: any) {
      setError(err.message || "Invalid OTP. Please try again.");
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
      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: "440px" }}>
        {/* Logo */}
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            textDecoration: "none",
            justifyContent: "center",
            marginBottom: "40px",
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
          <span
            style={{
              fontSize: "1.5rem",
              fontWeight: 800,
              color: "white",
            }}
          >
            Vertos<span style={{ color: "#818cf8" }}>Hub</span>
          </span>
        </Link>

        {/* Card */}
        <div className="glass-card glow-brand-sm" style={{ padding: "40px 32px" }}>
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <h1
              style={{
                fontSize: "1.6rem",
                fontWeight: 800,
                marginBottom: "8px",
                color: "white",
              }}
            >
              Welcome Back
            </h1>
            <p style={{ color: "#71717a", fontSize: "0.9rem" }}>
              Log in with your LPU email to continue
            </p>
          </div>

          {/* Spam Warning */}
          <div
            style={{
              background: "rgba(234, 179, 8, 0.08)",
              border: "1px solid rgba(234, 179, 8, 0.2)",
              borderRadius: "12px",
              padding: "14px 16px",
              marginBottom: "24px",
              display: "flex",
              gap: "12px",
              alignItems: "flex-start",
            }}
          >
            <Info size={18} color="#facc15" style={{ marginTop: "2px", flexShrink: 0 }} />
            <p style={{ fontSize: "0.82rem", color: "#fde68a", lineHeight: 1.5 }}>
              <strong>Important:</strong> OTP emails may land in your{" "}
              <strong>Spam / Junk folder</strong>. Please check there if you
              don&apos;t see it in your inbox.
            </p>
          </div>

          {step === "email" ? (
            <form onSubmit={handleSendOTP}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#a1a1aa",
                  marginBottom: "8px",
                }}
              >
                LPU Email Address
              </label>
              <div style={{ position: "relative", marginBottom: "20px" }}>
                <Mail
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
                  type="email"
                  className="input-dark"
                  placeholder="yourname@lpu.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: "42px" }}
                  required
                  id="login-email"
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
                    Send OTP
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#a1a1aa",
                  marginBottom: "8px",
                }}
              >
                Enter OTP
              </label>
              <div style={{ position: "relative", marginBottom: "12px" }}>
                <Lock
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
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  style={{ paddingLeft: "42px", letterSpacing: "0.3em", fontSize: "1.1rem" }}
                  maxLength={6}
                  required
                  id="login-otp"
                />
              </div>
              <p
                style={{
                  fontSize: "0.8rem",
                  color: "#52525b",
                  marginBottom: "20px",
                }}
              >
                Sent to {email} ·{" "}
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setOtp("");
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#818cf8",
                    cursor: "pointer",
                    fontSize: "0.8rem",
                  }}
                >
                  Change email
                </button>
              </p>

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
                    Verify & Log In
                    <CheckCircle2 size={18} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Error / Success Messages */}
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
          {message && (
            <div
              style={{
                marginTop: "16px",
                padding: "12px 14px",
                borderRadius: "10px",
                background: "rgba(34, 197, 94, 0.1)",
                border: "1px solid rgba(34, 197, 94, 0.2)",
                display: "flex",
                gap: "8px",
                alignItems: "center",
                fontSize: "0.85rem",
                color: "#4ade80",
              }}
            >
              <CheckCircle2 size={16} />
              {message}
            </div>
          )}
        </div>

        {/* Footer link */}
        <p
          style={{
            textAlign: "center",
            marginTop: "24px",
            color: "#52525b",
            fontSize: "0.9rem",
          }}
        >
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            style={{ color: "#818cf8", textDecoration: "none", fontWeight: 600 }}
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
