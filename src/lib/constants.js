export const STATUS_LABELS = {
  pending: "Pending", confirmed: "Confirmed", preparation: "Preparation", in_progress: "In Progress", completed: "Completed",
  rejected: "Rejected", cancelled: "Cancelled", unpaid: "Unpaid", paid: "Paid", failed: "Failed", refunded: "Refunded",
  active: "Active", inactive: "Inactive", published: "Published", hidden: "Hidden", awaiting: "Awaiting Payment",
};
export const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-900", confirmed: "bg-sky-100 text-sky-900", preparation: "bg-indigo-100 text-indigo-900",
  in_progress: "bg-violet-100 text-violet-900", completed: "bg-pistachio-100 text-pistachio-700", rejected: "bg-red-100 text-red-800",
  cancelled: "bg-paper-200 text-ink/70", unpaid: "bg-paper-200 text-ink/70", paid: "bg-pistachio-100 text-pistachio-700",
  failed: "bg-red-100 text-red-800", refunded: "bg-orange-100 text-orange-900", active: "bg-pistachio-100 text-pistachio-700",
  inactive: "bg-red-100 text-red-800", published: "bg-pistachio-100 text-pistachio-700", hidden: "bg-paper-200 text-ink/70",
  awaiting: "bg-turmeric-300/60 text-ink",
};
export const money = (n) => `৳${Number(n || 0).toLocaleString("en-US")}`;
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
export const dashPath = (role) => `/dashboard/${role || "customer"}`;
export const isAwaiting = (b) => b.status === "completed" && b.paymentStatus !== "paid";
export const EVENT_TYPES = ["Wedding", "Birthday", "Corporate Meeting", "Family Gathering", "Outdoor Party", "Other"];
export const MENU_CATEGORIES = ["Appetizer", "Main Course", "Side Dish", "Salad", "Dessert", "Beverage"];
export const FALLBACK_IMG = "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=900&q=70";