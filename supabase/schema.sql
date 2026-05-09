-- VertosHub Database Schema
-- Run this in your Supabase SQL Editor: https://supabase.com/dashboard/project/YOUR_PROJECT/sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Profiles ───
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  reg_no TEXT UNIQUE NOT NULL,
  course TEXT NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 1 AND year <= 5),
  batch TEXT,
  bio TEXT,
  avatar_url TEXT,
  is_guide BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Services ───
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guide_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('course_guidance', 'task_help', 'subject_help', 'project_help', 'exam_prep', 'assignment_help')),
  subject TEXT,
  description TEXT NOT NULL,
  rate INTEGER NOT NULL CHECK (rate >= 1),
  rate_type TEXT DEFAULT 'per_session' CHECK (rate_type IN ('per_session', 'per_hour')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Bookings ───
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES profiles(id),
  guide_id UUID NOT NULL REFERENCES profiles(id),
  service_id UUID NOT NULL REFERENCES services(id),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'completed', 'cancelled', 'paid')),
  scheduled_at TIMESTAMPTZ,
  message TEXT,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Reviews ───
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES profiles(id),
  reviewee_id UUID NOT NULL REFERENCES profiles(id),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(booking_id, reviewer_id) -- One review per booking per user
);

-- ─── Transactions ───
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES bookings(id),
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  total INTEGER NOT NULL,
  guide_payout INTEGER NOT NULL,
  admin_commission INTEGER NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'captured', 'failed', 'refunded')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Row Level Security (RLS) ───

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Profiles: anyone can read, only own profile can be updated
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Services: anyone can read active, guides can manage their own
CREATE POLICY "Active services are viewable by everyone"
  ON services FOR SELECT USING (true);

CREATE POLICY "Guides can insert their own services"
  ON services FOR INSERT WITH CHECK (auth.uid() = guide_id);

CREATE POLICY "Guides can update their own services"
  ON services FOR UPDATE USING (auth.uid() = guide_id);

CREATE POLICY "Guides can delete their own services"
  ON services FOR DELETE USING (auth.uid() = guide_id);

-- Bookings: users can see their own bookings (as student or guide)
CREATE POLICY "Users can view their own bookings"
  ON bookings FOR SELECT USING (auth.uid() = student_id OR auth.uid() = guide_id);

CREATE POLICY "Students can create bookings"
  ON bookings FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Involved users can update bookings"
  ON bookings FOR UPDATE USING (auth.uid() = student_id OR auth.uid() = guide_id);

-- Reviews: anyone can read, reviewers can insert
CREATE POLICY "Reviews are viewable by everyone"
  ON reviews FOR SELECT USING (true);

CREATE POLICY "Users can insert reviews"
  ON reviews FOR INSERT WITH CHECK (auth.uid() = reviewer_id);

-- Transactions: users can see their own, service role can manage
CREATE POLICY "Users can view their own transactions"
  ON transactions FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = transactions.booking_id
      AND (bookings.student_id = auth.uid() OR bookings.guide_id = auth.uid())
    )
  );

-- Allow service role (API routes) to insert transactions
CREATE POLICY "Service role can insert transactions"
  ON transactions FOR INSERT WITH CHECK (true);

CREATE POLICY "Service role can update transactions"
  ON transactions FOR UPDATE USING (true);

-- ─── Indexes ───
CREATE INDEX idx_services_guide_id ON services(guide_id);
CREATE INDEX idx_services_category ON services(category);
CREATE INDEX idx_services_is_active ON services(is_active);
CREATE INDEX idx_bookings_student_id ON bookings(student_id);
CREATE INDEX idx_bookings_guide_id ON bookings(guide_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_reviews_reviewee_id ON reviews(reviewee_id);
CREATE INDEX idx_transactions_booking_id ON transactions(booking_id);
