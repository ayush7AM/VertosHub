import Link from "next/link";
import {
  GraduationCap,
  BookOpen,
  Users,
  Star,
  ArrowRight,
  Shield,
  Zap,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Course Guidance",
    desc: "Get personalized advice from seniors who've been through your courses.",
  },
  {
    icon: Zap,
    title: "Task Completion",
    desc: "Find peers to help you complete assignments, projects, and more.",
  },
  {
    icon: MessageCircle,
    title: "Subject Help",
    desc: "One-on-one sessions for tough subjects and unit-wise preparation.",
  },
  {
    icon: Shield,
    title: "Verified LPU Only",
    desc: "Only @lpu.in email holders can join. 100% authentic student network.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Sign Up with @lpu.in",
    desc: "Verify your identity with your LPU email. OTP-based, no passwords to remember.",
  },
  {
    step: "02",
    title: "Complete Your Profile",
    desc: "Add your registration number, course, year, and what you can help with.",
  },
  {
    step: "03",
    title: "Find or Become a Guide",
    desc: "Browse available guides or list your own services to help fellow students.",
  },
  {
    step: "04",
    title: "Book & Pay Securely",
    desc: "Book sessions, pay via UPI/cards through Razorpay. Secure and instant.",
  },
];

const STATS = [
  { value: "LPU", label: "Exclusive Network" },
  { value: "₹0", label: "Free to Join" },
  { value: "2.5%", label: "Low Platform Fee" },
  { value: "UPI", label: "Instant Payments" },
];

export default function HomePage() {
  return (
    <div className="animated-bg min-h-screen">
      {/* ─── Navbar ─── */}
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          padding: "16px 0",
          background: "rgba(9, 9, 11, 0.8)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(63, 63, 70, 0.3)",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "0 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              textDecoration: "none",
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
              }}
            >
              <GraduationCap size={20} color="white" />
            </div>
            <span
              style={{
                fontSize: "1.3rem",
                fontWeight: 800,
                color: "white",
                letterSpacing: "-0.02em",
              }}
            >
              Vertos<span style={{ color: "#818cf8" }}>Hub</span>
            </span>
          </Link>

          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <Link href="/login">
              <button className="btn-ghost">Log In</button>
            </Link>
            <Link href="/signup">
              <button className="btn-primary" style={{ padding: "10px 20px" }}>
                Get Started
                <ArrowRight size={16} />
              </button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "120px 24px 80px",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: "800px" }}>
          <div
            className="badge badge-brand"
            style={{ margin: "0 auto 24px", fontSize: "0.8rem" }}
          >
            <Shield size={14} />
            Exclusively for LPU Students
          </div>

          <h1
            style={{
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              marginBottom: "24px",
            }}
          >
            Your Campus.
            <br />
            <span className="gradient-text">Your Network.</span>
            <br />
            Your Growth.
          </h1>

          <p
            style={{
              fontSize: "1.15rem",
              color: "#a1a1aa",
              maxWidth: "600px",
              margin: "0 auto 40px",
              lineHeight: 1.7,
            }}
          >
            Connect with seniors and peers at LPU for course guidance, project
            help, exam prep, and more. Verified students only. Pay securely via
            UPI.
          </p>

          <div
            style={{
              display: "flex",
              gap: "16px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link href="/signup">
              <button
                className="btn-primary"
                style={{ padding: "16px 32px", fontSize: "1.05rem" }}
              >
                <GraduationCap size={20} />
                Join VertosHub
              </button>
            </Link>
            <Link href="/explore">
              <button
                className="btn-secondary"
                style={{ padding: "16px 32px", fontSize: "1.05rem" }}
              >
                Browse Guides
                <ArrowRight size={18} />
              </button>
            </Link>
          </div>

          {/* Stats row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "16px",
              marginTop: "64px",
              maxWidth: "600px",
              margin: "64px auto 0",
            }}
          >
            {STATS.map((s) => (
              <div key={s.label} style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: 800,
                    color: "#818cf8",
                  }}
                >
                  {s.value}
                </div>
                <div style={{ fontSize: "0.8rem", color: "#71717a" }}>
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features ─── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          padding: "80px 24px",
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "56px" }}>
          <h2
            style={{
              fontSize: "2.2rem",
              fontWeight: 800,
              marginBottom: "12px",
              letterSpacing: "-0.02em",
            }}
          >
            Everything You Need to{" "}
            <span className="gradient-text">Succeed</span>
          </h2>
          <p style={{ color: "#71717a", fontSize: "1.05rem" }}>
            From course guidance to project completion — VertosHub has you
            covered.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "20px",
          }}
        >
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="glass-card card-hover"
              style={{ padding: "32px 24px" }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "rgba(99, 102, 241, 0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "20px",
                }}
              >
                <f.icon size={22} color="#818cf8" />
              </div>
              <h3
                style={{
                  fontSize: "1.1rem",
                  fontWeight: 700,
                  marginBottom: "8px",
                  color: "white",
                }}
              >
                {f.title}
              </h3>
              <p
                style={{ fontSize: "0.9rem", color: "#a1a1aa", lineHeight: 1.6 }}
              >
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          padding: "80px 24px",
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "56px" }}>
          <h2
            style={{
              fontSize: "2.2rem",
              fontWeight: 800,
              marginBottom: "12px",
              letterSpacing: "-0.02em",
            }}
          >
            How It <span className="gradient-text">Works</span>
          </h2>
          <p style={{ color: "#71717a", fontSize: "1.05rem" }}>
            Get started in minutes. Four simple steps.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gap: "24px",
          }}
        >
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="glass-card-light"
              style={{
                padding: "28px 32px",
                display: "flex",
                gap: "24px",
                alignItems: "flex-start",
              }}
            >
              <div
                style={{
                  minWidth: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: "linear-gradient(135deg, #6366f1, #4f46e5)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: "1rem",
                  color: "white",
                }}
              >
                {s.step}
              </div>
              <div>
                <h3
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    marginBottom: "6px",
                    color: "white",
                  }}
                >
                  {s.title}
                </h3>
                <p style={{ fontSize: "0.9rem", color: "#a1a1aa", lineHeight: 1.6 }}>
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section
        style={{
          position: "relative",
          zIndex: 1,
          padding: "80px 24px",
          textAlign: "center",
        }}
      >
        <div
          className="glass-card glow-brand"
          style={{
            maxWidth: "700px",
            margin: "0 auto",
            padding: "56px 40px",
          }}
        >
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #6366f1, #4f46e5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 24px",
            }}
          >
            <Users size={28} color="white" />
          </div>
          <h2
            style={{
              fontSize: "2rem",
              fontWeight: 800,
              marginBottom: "12px",
              letterSpacing: "-0.02em",
            }}
          >
            Ready to Get Started?
          </h2>
          <p
            style={{
              color: "#a1a1aa",
              marginBottom: "32px",
              fontSize: "1.05rem",
              maxWidth: "500px",
              margin: "0 auto 32px",
            }}
          >
            Join the LPU peer network. Help others or get help — it&apos;s your
            choice.
          </p>
          <Link href="/signup">
            <button
              className="btn-primary"
              style={{ padding: "16px 40px", fontSize: "1.05rem" }}
            >
              Create Your Account
              <ArrowRight size={18} />
            </button>
          </Link>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer
        style={{
          position: "relative",
          zIndex: 1,
          borderTop: "1px solid rgba(63, 63, 70, 0.3)",
          padding: "32px 24px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              color: "#71717a",
              fontSize: "0.85rem",
            }}
          >
            <GraduationCap size={16} />
            <span>
              © 2026 VertosHub. Made for LPU students.
            </span>
          </div>
          <div
            style={{
              display: "flex",
              gap: "24px",
              fontSize: "0.85rem",
              color: "#52525b",
            }}
          >
            <a href="#" style={{ color: "inherit", textDecoration: "none" }}>
              Privacy
            </a>
            <a href="#" style={{ color: "inherit", textDecoration: "none" }}>
              Terms
            </a>
            <a href="#" style={{ color: "inherit", textDecoration: "none" }}>
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
