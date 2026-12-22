"use client";
import { Loader2, Inbox, AlertTriangle, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { STATUS_LABELS, STATUS_STYLES } from "@/lib/constants";

export const Spinner = ({ className = "" }) => <Loader2 className={`animate-spin ${className}`} />;
export const FullSpinner = ({ label = "Loading…" }) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-wine-800" role="status">
    <Spinner className="h-8 w-8" /><p className="text-sm">{label}</p>
  </div>
);
export const Skeleton = ({ className = "" }) => <div className={`animate-pulse rounded-lg bg-ink/10 ${className}`} />;
export const CardSkeletons = ({ n = 6 }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} className="card overflow-hidden">
        <Skeleton className="h-48 rounded-none" />
        <div className="space-y-3 p-5"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-1/2" /></div>
      </div>
    ))}
  </div>
);
export const TableSkeleton = ({ rows = 5 }) => (
  <div className="card space-y-3 p-4">{Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
);
export const Empty = ({ title = "Nothing here yet", text, action }) => (
  <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
    <Inbox className="h-10 w-10 text-wine-700/50" />
    <p className="font-display text-lg font-semibold text-wine-900">{title}</p>
    {text && <p className="max-w-sm text-sm text-ink/60">{text}</p>}
    {action}
  </div>
);
export const ErrorBox = ({ message, onRetry }) => (
  <div className="card flex flex-col items-center gap-3 border-red-200 bg-red-50 px-6 py-10 text-center" role="alert">
    <AlertTriangle className="h-9 w-9 text-red-700" />
    <p className="font-medium text-red-900">{message || "We could not load this data."}</p>
    {onRetry && <button onClick={onRetry} className="btn-outline btn-sm">Try again</button>}
  </div>
);
export const StatusBadge = ({ status, label }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status] || "bg-paper-200 text-ink/70"}`}>
    {label || STATUS_LABELS[status] || status}
  </span>
);
export const StatCard = ({ icon: Icon, label, value, hint, tone = "bg-wine-100 text-wine-800" }) => (
  <div className="card flex items-center gap-4 p-5">
    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${tone}`}><Icon className="h-6 w-6" /></div>
    <div className="min-w-0">
      <p className="text-sm text-ink/60">{label}</p>
      <p className="font-display text-2xl font-semibold text-ink">{value}</p>
      {hint && <p className="text-xs text-ink/50">{hint}</p>}
    </div>
  </div>
);
export const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="text-2xl font-semibold text-wine-900 sm:text-3xl">{title}</h1>{subtitle && <p className="mt-1 text-sm text-ink/60">{subtitle}</p>}</div>
    {action}
  </div>
);

export function Modal({ open, onClose, title, children, wide }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            className={`max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl ${wide ? "sm:max-w-3xl" : "sm:max-w-lg"}`}>
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 className="text-xl font-semibold text-wine-900">{title}</h2>
              <button onClick={onClose} aria-label="Close" className="rounded-md p-1 hover:bg-paper-100"><X className="h-5 w-5" /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Confirm({ open, title, message, confirmText = "Confirm", danger, loading, onConfirm, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-ink/70">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn-outline" onClick={onClose} disabled={loading}>Keep as is</button>
        <button className={danger ? "btn-danger" : "btn-primary"} onClick={onConfirm} disabled={loading}>
          {loading && <Spinner className="h-4 w-4" />}{confirmText}
        </button>
      </div>
    </Modal>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - nums[i - 1] > 1 && <span className="text-ink/40">…</span>}
          <button onClick={() => onChange(n)} aria-current={n === page ? "page" : undefined}
            className={`h-8 min-w-8 rounded-lg px-2 text-sm font-semibold ${n === page ? "bg-wine-800 text-white" : "border border-ink/15 hover:bg-paper-100"}`}>{n}</button>
        </span>
      ))}
      <button className="btn-outline btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
}

export function DataTable({ columns, rows, empty = "No records found", emptyText }) {
  if (!rows?.length) return <Empty title={empty} text={emptyText} />;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-paper-100 text-wine-900">
          <tr>{columns.map((c) => <th key={c.key} className="px-4 py-3 font-semibold">{c.label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {rows.map((r, i) => (
            <tr key={r._id || r.id || i} className="hover:bg-paper-50">
              {columns.map((c) => <td key={c.key} className="px-4 py-3 align-middle">{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Field = ({ label, children, hint }) => (
  <div><label className="label">{label}</label>{children}{hint && <p className="mt-1 text-xs text-ink/50">{hint}</p>}</div>
);