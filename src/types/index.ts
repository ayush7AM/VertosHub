export interface Profile {
  id: string;
  email: string;
  full_name: string;
  reg_no: string;
  course: string;
  year: number;
  batch: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_guide: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  guide_id: string;
  title: string;
  category: ServiceCategory;
  subject: string | null;
  description: string;
  rate: number;
  rate_type: "per_session" | "per_hour";
  is_active: boolean;
  created_at: string;
  // Joined fields
  guide?: Profile;
  avg_rating?: number;
  review_count?: number;
}

export type ServiceCategory =
  | "course_guidance"
  | "task_help"
  | "subject_help"
  | "project_help"
  | "exam_prep"
  | "assignment_help";

export const SERVICE_CATEGORIES: Record<ServiceCategory, string> = {
  course_guidance: "Course Guidance",
  task_help: "Task Completion",
  subject_help: "Subject / Unit Help",
  project_help: "Project Help",
  exam_prep: "Exam Preparation",
  assignment_help: "Assignment Help",
};

export interface Booking {
  id: string;
  student_id: string;
  guide_id: string;
  service_id: string;
  status: BookingStatus;
  scheduled_at: string | null;
  message: string | null;
  amount: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  student?: Profile;
  guide?: Profile;
  service?: Service;
  transaction?: Transaction;
  review?: Review;
}

export type BookingStatus =
  | "pending"
  | "accepted"
  | "completed"
  | "cancelled"
  | "paid";

export interface Review {
  id: string;
  booking_id: string;
  reviewer_id: string;
  reviewee_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  // Joined fields
  reviewer?: Profile;
}

export interface Transaction {
  id: string;
  booking_id: string;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  total: number;
  guide_payout: number;
  admin_commission: number;
  status: "pending" | "captured" | "failed" | "refunded";
  created_at: string;
}

export const COURSES = [
  "B.Tech CSE",
  "B.Tech ECE",
  "B.Tech ME",
  "B.Tech CE",
  "B.Tech EEE",
  "BCA",
  "MCA",
  "MBA",
  "B.Com",
  "BBA",
  "B.Sc",
  "M.Tech",
  "B.Des",
  "BA",
  "Other",
] as const;

export const YEARS = [1, 2, 3, 4, 5] as const;
