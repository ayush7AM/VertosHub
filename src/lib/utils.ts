import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function calculateCommission(amount: number): {
  total: number;
  guidePayout: number;
  adminCommission: number;
} {
  const adminCommission = Math.round(amount * 0.025);
  const guidePayout = amount - adminCommission;
  return { total: amount, guidePayout, adminCommission };
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function isLPUEmail(email: string): boolean {
  return email.toLowerCase().endsWith("@lpu.in");
}
