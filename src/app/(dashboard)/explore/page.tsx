"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, getInitials } from "@/lib/utils";
import { SERVICE_CATEGORIES, COURSES } from "@/types";
import type { Service, ServiceCategory } from "@/types";
import {
  Search,
  Filter,
  Star,
  ArrowRight,
  BookOpen,
  X,
} from "lucide-react";

export default function ExplorePage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchServices();
  }, [selectedCategory, selectedCourse]);

  const fetchServices = async () => {
    setLoading(true);
    const supabase = createClient();

    let query = supabase
      .from("services")
      .select("*, guide:profiles!services_guide_id_fkey(*)")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (selectedCategory) {
      query = query.eq("category", selectedCategory);
    }

    const { data } = await query;

    let filtered = data || [];

    // Filter by course (from the guide's profile)
    if (selectedCourse) {
      filtered = filtered.filter((s) => s.guide?.course === selectedCourse);
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.subject?.toLowerCase().includes(q) ||
          s.guide?.full_name.toLowerCase().includes(q) ||
          s.guide?.course.toLowerCase().includes(q)
      );
    }

    // Fetch average ratings for each service's guide
    for (const service of filtered) {
      const { data: reviews } = await supabase
        .from("reviews")
        .select("rating")
        .eq("reviewee_id", service.guide_id);

      if (reviews && reviews.length > 0) {
        service.avg_rating =
          reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        service.review_count = reviews.length;
      }
    }

    setServices(filtered);
    setLoading(false);
  };

  const clearFilters = () => {
    setSelectedCategory("");
    setSelectedCourse("");
    setSearchQuery("");
  };

  const hasFilters = selectedCategory || selectedCourse || searchQuery;

  return (
    <div>
      <div style={{ marginBottom: "32px" }}>
        <h1
          style={{
            fontSize: "1.8rem",
            fontWeight: 800,
            color: "white",
            marginBottom: "4px",
          }}
        >
          Explore Guides
        </h1>
        <p style={{ color: "#71717a", fontSize: "0.95rem" }}>
          Find the perfect guide for your academic needs
        </p>
      </div>

      {/* Search + Filters */}
      <div style={{ marginBottom: "24px" }}>
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "16px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ position: "relative", flex: 1, minWidth: "240px" }}>
            <Search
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
              placeholder="Search guides, subjects, courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchServices()}
              style={{ paddingLeft: "42px" }}
              id="explore-search"
            />
          </div>
          <button
            className="btn-secondary"
            onClick={() => setShowFilters(!showFilters)}
            style={{ padding: "12px 18px" }}
          >
            <Filter size={16} />
            Filters
            {hasFilters && (
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: "#6366f1",
                }}
              />
            )}
          </button>
          <button
            className="btn-primary"
            onClick={fetchServices}
            style={{ padding: "12px 20px" }}
          >
            <Search size={16} />
            Search
          </button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div
            className="glass-card"
            style={{
              padding: "20px",
              marginBottom: "16px",
              display: "flex",
              gap: "16px",
              flexWrap: "wrap",
              alignItems: "flex-end",
            }}
          >
            <div style={{ minWidth: "200px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "#a1a1aa",
                  marginBottom: "6px",
                }}
              >
                Category
              </label>
              <select
                className="input-dark"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{ padding: "10px 14px" }}
              >
                <option value="">All Categories</option>
                {Object.entries(SERVICE_CATEGORIES).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ minWidth: "200px" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "#a1a1aa",
                  marginBottom: "6px",
                }}
              >
                Guide&apos;s Course
              </label>
              <select
                className="input-dark"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                style={{ padding: "10px 14px" }}
              >
                <option value="">All Courses</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <button
                className="btn-ghost"
                onClick={clearFilters}
                style={{ color: "#f87171", gap: "6px" }}
              >
                <X size={14} />
                Clear
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "80px 0",
          }}
        >
          <div className="spinner spinner-lg" />
        </div>
      ) : services.length === 0 ? (
        <div
          className="glass-card"
          style={{ padding: "64px", textAlign: "center" }}
        >
          <BookOpen size={48} color="#3f3f46" style={{ margin: "0 auto 16px" }} />
          <h3
            style={{
              fontSize: "1.1rem",
              fontWeight: 700,
              color: "#a1a1aa",
              marginBottom: "8px",
            }}
          >
            No guides found
          </h3>
          <p style={{ color: "#52525b", fontSize: "0.9rem" }}>
            {hasFilters
              ? "Try adjusting your filters or search query"
              : "No guides available yet. Be the first to become a guide!"}
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: "16px",
          }}
        >
          {services.map((service) => (
            <Link
              key={service.id}
              href={`/guide/${service.guide_id}`}
              style={{ textDecoration: "none" }}
            >
              <div
                className="glass-card card-hover"
                style={{ padding: "24px", cursor: "pointer", height: "100%" }}
              >
                {/* Guide info */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "12px",
                      background: "linear-gradient(135deg, #6366f1, #4f46e5)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.85rem",
                      fontWeight: 700,
                      color: "white",
                      flexShrink: 0,
                    }}
                  >
                    {getInitials(service.guide?.full_name || "?")}
                  </div>
                  <div style={{ overflow: "hidden" }}>
                    <div
                      style={{
                        fontWeight: 600,
                        color: "white",
                        fontSize: "0.9rem",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {service.guide?.full_name}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#71717a" }}>
                      {service.guide?.course} · Year {service.guide?.year}
                    </div>
                  </div>
                  {service.avg_rating ? (
                    <div
                      style={{
                        marginLeft: "auto",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        flexShrink: 0,
                      }}
                    >
                      <Star size={14} color="#f59e0b" fill="#f59e0b" />
                      <span
                        style={{
                          fontSize: "0.85rem",
                          fontWeight: 600,
                          color: "#facc15",
                        }}
                      >
                        {service.avg_rating.toFixed(1)}
                      </span>
                      <span style={{ fontSize: "0.75rem", color: "#52525b" }}>
                        ({service.review_count})
                      </span>
                    </div>
                  ) : null}
                </div>

                {/* Service info */}
                <div
                  className="badge badge-brand"
                  style={{ marginBottom: "10px" }}
                >
                  {SERVICE_CATEGORIES[service.category] || service.category}
                </div>
                <h3
                  style={{
                    fontSize: "1.05rem",
                    fontWeight: 700,
                    color: "white",
                    marginBottom: "6px",
                  }}
                >
                  {service.title}
                </h3>
                <p
                  style={{
                    fontSize: "0.85rem",
                    color: "#a1a1aa",
                    lineHeight: 1.5,
                    marginBottom: "16px",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {service.description}
                </p>

                {/* Footer */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    paddingTop: "12px",
                    borderTop: "1px solid rgba(63, 63, 70, 0.3)",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: "1.2rem",
                        fontWeight: 800,
                        color: "white",
                      }}
                    >
                      {formatCurrency(service.rate)}
                    </span>
                    <span
                      style={{
                        fontSize: "0.78rem",
                        color: "#71717a",
                        marginLeft: "4px",
                      }}
                    >
                      /{service.rate_type === "per_hour" ? "hr" : "session"}
                    </span>
                  </div>
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      fontSize: "0.82rem",
                      color: "#818cf8",
                      fontWeight: 500,
                    }}
                  >
                    View Guide
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
