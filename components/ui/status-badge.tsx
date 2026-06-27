const styles: Record<string, string> = {
  NEW: "bg-blue-50 text-blue-700", CONTACTED: "bg-violet-50 text-violet-700", INSPECTION_PLANNED: "bg-amber-50 text-amber-700",
  OFFER_SENT: "bg-cyan-50 text-cyan-700", WON: "bg-emerald-50 text-emerald-700", LOST: "bg-red-50 text-red-700",
  DRAFT: "bg-slate-100 text-slate-700", SENT: "bg-blue-50 text-blue-700", ACCEPTED: "bg-emerald-50 text-emerald-700",
  REJECTED: "bg-red-50 text-red-700", CONFIRMED: "bg-emerald-50 text-emerald-700", PLANNED: "bg-blue-50 text-blue-700",
  IN_PROGRESS: "bg-amber-50 text-amber-700", COMPLETED: "bg-slate-100 text-slate-700"
};
export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] || "bg-slate-100 text-slate-700"}`}>{label || status}</span>;
}
