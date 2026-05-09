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
  UserPlus,
} from "lucide-react";

export default function SignupPage() {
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
      setError(
        "Only @lpu.in email addresses can register. Please use your LPU email."
      );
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
      setMessage(
        "OTP sent to your LPU email! Check your inbox and spam/junk folder."
      );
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
      const { error } = await supabase.auth.verifyOtp({
        email: email.toLowerCase(),
        token: otp,
        type: "email",
      });

      if (error) throw error;

      // After signup, redirect to onboarding to fill profile
      router.push("/onboarding");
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
      <div
        style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: "440px" }}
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
          <span style={{ fontSize: "1.5rem", fontWeight: 800, color: "white" }}>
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
              Create Your Account
            </h1>
            <p style={{ color: "#71717a", fontSize: "0.9rem" }}>
              Join VertosHub with your LPU email
            </p>
          </div>

          {/* Spam + Email Warning */}
          <div
            style={{
              background: "rgba(234, 179, 8, 0.08)",
              border: "1px solid rgba(234, 179, 8, 0.2)",
              borderRadius: "12px",
              padding: "14px 16px",
              marginBottom: "16px",
              display: "flex",
              gap: "12px",
              alignItems: "flex-start",
            }}
          >
            <Info size={18} color="#facc15" style={{ marginTop: "2px", flexShrink: 0 }} />
            <p style={{ fontSize: "0.82rem", color: "#fde68a", lineHeight: 1.5 }}>
              <strong>Check your Spam/Junk folder</strong> for the OTP email.
              LPU email servers sometimes filter these automatically.
            </p>
          </div>

          <div
            style={{
              background: "rgba(99, 102, 241, 0.08)",
              border: "1px solid rgba(99, 102, 241, 0.2)",
              borderRadius: "12px",
              padding: "14px 16px",
              marginBottom: "24px",
              display: "flex",
              gap: "12px",
              alignItems: "flex-start",
            }}
          >
            <Lock size={18} color="#818cf8" style={{ marginTop: "2px", flexShrink: 0 }} />
            <p style={{ fontSize: "0.82rem", color: "#c7d2fe", lineHeight: 1.5 }}>
              Only <strong>@lpu.in</strong> email addresses are allowed.
              One account per email. No passwords — just OTP.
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
                Your LPU Email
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
                  placeholder="12345678@lpu.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: "42px" }}
                  required
                  id="signup-email"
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
                    <UserPlus size={18} />
                    Send OTP & Sign Up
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
                  style={{
                    paddingLeft: "42px",
                    letterSpacing: "0.3em",
                    fontSize: "1.1rem",
                  }}
                  maxLength={6}
                  required
                  id="signup-otp"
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
                    Verify & Create Account
                    <CheckCircle2 size={18} />
                  </>
                )}
              </button>
            </form>
          )}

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

        <p
          style={{
            textAlign: "center",
            marginTop: "24px",
            color: "#52525b",
            fontSize: "0.9rem",
          }}
        >
          Already have an account?{" "}
          <Link
            href="/login"
            style={{ color: "#818cf8", textDecoration: "none", fontWeight: 600 }}
          >
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
