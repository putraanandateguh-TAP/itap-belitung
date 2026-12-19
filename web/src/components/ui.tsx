// Primitif UI — dari replica/design/components.md (38 komponen).
// Semua memakai token (class Tailwind dari @theme), tanpa hex mentah.
// #01 Tombol, #02 Kolom Input, #08 Pagination, #18 Badge Status,
// #34 Toast, #35 Banner, #36 Status Kosong, #37 Skeleton,
// #04 Switch, #05 Pemilih Bahasa, #38 Modal.
// Client component: label status/paginasi mengikuti bahasa antarmuka aktif.
"use client";

import Link from "next/link";
import { cloneElement, isValidElement, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactElement, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { AlertTriangle, Info, Loader2, SearchX } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

// --- #01 Tombol ---------------------------------------------------------------
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "link" | "navy" | "turquoise" | "coral";
type ButtonSize = "sm" | "md" | "lg";

// Kontras (globals.css): teks di atas turquoise/coral murni pakai navy,
// bukan putih. Primary = turquoise-ink (aman teks putih).
const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-dark",
  secondary: "border border-line bg-canvas text-ink hover:bg-surface-alt",
  ghost: "text-accent hover:bg-surface-alt",
  danger: "bg-danger text-on-accent hover:opacity-90",
  link: "text-accent underline-offset-2 hover:underline",
  navy: "bg-surface-dark text-ink-on-dark hover:bg-surface-dark-deep",
  turquoise: "bg-turquoise font-bold text-surface-dark hover:brightness-110",
  coral: "bg-coral font-bold text-surface-dark hover:brightness-105",
};
// Target sentuh: md/lg ≥44px (V1 audit visual); sm 36px khusus baris
// padat (tabel admin) — jangan pakai sm untuk CTA utama.
const buttonSizes: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-sm",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-12 px-6 text-base",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({ variant = "primary", size = "md", loading = false, className = "", children, disabled, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-transform focus-visible:outline-2 focus-visible:outline-accent active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

export function ButtonLink({ href, variant = "primary", size = "md", className = "", children }: ButtonLinkProps) {
  return (
    <Link href={href} className={`inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-transform focus-visible:outline-2 focus-visible:outline-accent active:scale-[0.98] ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`}>
      {children}
    </Link>
  );
}

// --- #02 Kolom Input -----------------------------------------------------------
export function Field({ label, hint, error, children, id }: { label: string; hint?: string; error?: string; children: ReactNode; id: string }) {
  // Hubungkan hint/error ke kontrolnya (aria-describedby) supaya pembaca
  // layar membacanya bersama label, bukan sebagai teks lepas.
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<{ "aria-describedby"?: string }>, { "aria-describedby": describedBy })
    : children;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {control}
      {hint && !error && <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

const inputBase =
  "min-h-11 w-full rounded-md border border-line-input bg-canvas px-3 text-base text-ink placeholder:text-muted focus:border-accent focus:outline-2 focus:outline-accent disabled:bg-surface disabled:text-muted";

export function TextInput({ error, ...rest }: InputHTMLAttributes<HTMLInputElement> & { error?: boolean }) {
  return <input aria-invalid={error || undefined} className={`${inputBase} ${error ? "border-danger" : ""}`} {...rest} />;
}

export function TextArea({ error, ref, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean; ref?: React.Ref<HTMLTextAreaElement> }) {
  return <textarea ref={ref} aria-invalid={error || undefined} rows={6} className={`w-full rounded-md border border-line-input bg-canvas px-3 py-2 text-base text-ink placeholder:text-muted focus:border-accent focus:outline-2 focus:outline-accent ${error ? "border-danger" : ""}`} {...rest} />;
}

export function SelectInput({ error, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { error?: boolean }) {
  return (
    <select aria-invalid={error || undefined} className={`${inputBase} ${error ? "border-danger" : ""}`} {...rest}>
      {children}
    </select>
  );
}

// --- #04 Switch -----------------------------------------------------------------
export function Switch({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; id: string }) {
  return (
    <span className="inline-flex items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        id={id}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors after:absolute after:-inset-y-2.5 after:inset-x-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-accent ${checked ? "bg-accent" : "bg-border"}`}
      >
        <span className={`absolute top-0.5 size-5 rounded-full bg-canvas shadow-sm transition-all ${checked ? "left-5" : "left-0.5"}`} />
      </button>
      <span id={`${id}-label`} className="text-sm text-ink">{label}</span>
    </span>
  );
}

// --- #18 Badge Status ------------------------------------------------------------
export type BadgeTone = "active" | "sold" | "disabled" | "review" | "rejected" | "draft" | "info" | "example";
const badgeTones: Record<BadgeTone, string> = {
  active: "bg-success-soft text-success",
  sold: "bg-surface text-muted",
  disabled: "bg-warning-soft text-warning",
  review: "bg-surface-alt text-accent-dark",
  rejected: "bg-danger-soft text-danger",
  draft: "bg-surface text-muted",
  info: "bg-surface-alt text-accent-dark",
  example: "bg-warning-soft text-warning",
};

export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-semibold ${badgeTones[tone]}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const { t } = useLanguage();
  const map: Record<string, { tone: BadgeTone; key: string }> = {
    published: { tone: "active", key: "ui.statusPublished" },
    draft: { tone: "draft", key: "ui.statusDraft" },
    review: { tone: "review", key: "ui.statusReview" },
    returned: { tone: "rejected", key: "ui.statusReturned" },
    unpublished: { tone: "sold", key: "ui.statusUnpublished" },
    approved: { tone: "active", key: "ui.statusApproved" },
    pending: { tone: "review", key: "ui.statusPending" },
    rejected: { tone: "rejected", key: "ui.statusRejected" },
    open: { tone: "review", key: "ui.statusOpen" },
    hidden: { tone: "sold", key: "ui.statusHidden" },
    dismissed: { tone: "draft", key: "ui.statusDismissed" },
    reviewed: { tone: "active", key: "ui.statusReviewed" },
    aktif: { tone: "active", key: "ui.statusAktif" },
    terjual: { tone: "sold", key: "ui.statusTerjual" },
    dinonaktifkan: { tone: "disabled", key: "ui.statusDinonaktifkan" },
    dihapus: { tone: "sold", key: "ui.statusDihapus" },
  };
  const m = map[status];
  if (!m) return <Badge tone="draft">{status}</Badge>;
  return <Badge tone={m.tone}>{t(m.key)}</Badge>;
}

// --- #35 Banner Peringatan ---------------------------------------------------------
export function Banner({ tone = "info", children, onClose }: { tone?: "info" | "warning" | "error" | "success"; children: ReactNode; onClose?: () => void }) {
  const { t } = useLanguage();
  const tones = {
    info: "bg-surface-alt text-ink",
    warning: "bg-warning-soft text-warning",
    error: "bg-danger-soft text-danger",
    success: "bg-success-soft text-success",
  } as const;
  const role = tone === "error" || tone === "warning" ? "alert" : undefined;
  return (
    <div role={role} className={`flex items-start gap-2 rounded-md border p-3 text-sm font-medium ${tones[tone]}`}>
      {tone === "info" ? <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}
      <div className="flex-1">{children}</div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label={t("ui.closeWarning")} className="-my-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded hover:opacity-70 focus-visible:outline-2 focus-visible:outline-accent">
          ✕
        </button>
      )}
    </div>
  );
}

// --- #36 Status Kosong ---------------------------------------------------------------
export function EmptyState({ title, desc, action, titleAs = "h2" }: { title: string; desc: string; action?: ReactNode; titleAs?: "h1" | "h2" }) {
  const TitleTag = titleAs;
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-line bg-canvas px-4 py-12 text-center">
      <SearchX className="size-12 text-muted" aria-hidden="true" />
      <TitleTag className="text-lg font-semibold text-ink">{title}</TitleTag>
      <p className="max-w-md text-sm text-muted">{desc}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

// --- #37 Skeleton ---------------------------------------------------------------------
export function CardSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-lg border border-line bg-canvas p-4">
      <div className="skeleton aspect-video w-full" />
      <div className="skeleton mt-3 h-5 w-3/4" />
      <div className="skeleton mt-2 h-4 w-1/2" />
    </div>
  );
}

export function ArticleCardSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => <CardSkeleton key={i} />)}
    </div>
  );
}

// --- #08 Pagination ---------------------------------------------------------------------
export function Pagination({ page, totalPages, baseHref }: { page: number; totalPages: number; baseHref: string }) {
  const { t } = useLanguage();
  if (totalPages <= 1) return null;
  const href = (p: number) => `${baseHref}${baseHref.includes("?") ? "&" : "?"}page=${p}`;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );
  return (
    <nav aria-label={t("ui.pagination")} className="mt-8 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} className="flex min-h-11 items-center rounded-md border border-line bg-canvas px-3 text-sm font-semibold text-ink hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent">
          {t("ui.prev")}
        </Link>
      ) : (
        <span aria-disabled="true" className="flex min-h-11 items-center rounded-md border border-line bg-canvas px-3 text-sm font-semibold text-muted opacity-50">
          {t("ui.prev")}
        </span>
      )}
      {pages.map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={`flex min-h-11 w-11 items-center justify-center rounded-md text-sm font-semibold focus-visible:outline-2 focus-visible:outline-accent ${p === page ? "bg-accent text-on-accent" : "border border-line bg-canvas text-ink hover:bg-surface"}`}
        >
          {p}
        </Link>
      ))}
      {page < totalPages ? (
        <Link href={href(page + 1)} className="flex min-h-11 items-center rounded-md border border-line bg-canvas px-3 text-sm font-semibold text-ink hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent">
          {t("ui.next")}
        </Link>
      ) : (
        <span aria-disabled="true" className="flex min-h-11 items-center rounded-md border border-line bg-canvas px-3 text-sm font-semibold text-muted opacity-50">
          {t("ui.next")}
        </span>
      )}
    </nav>
  );
}

// --- #05 Pemilih Bahasa (ID/EN) ------------------------------------------------------------
export function LanguagePicker({ value, onChange }: { value: "id" | "en"; onChange: (v: "id" | "en") => void }) {
  const { t } = useLanguage();
  return (
    <div role="group" aria-label={t("settings.languagePicker")} className="inline-flex rounded-md border border-line bg-canvas p-0.5">
      {(["id", "en"] as const).map((lang) => (
        <button
          key={lang}
          type="button"
          aria-pressed={value === lang}
          onClick={() => onChange(lang)}
          className={`min-h-10 min-w-11 rounded-md px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-accent ${value === lang ? "bg-surface-alt text-accent-dark" : "text-muted"}`}
        >
          {lang === "id" ? "ID" : "EN"}
        </button>
      ))}
    </div>
  );
}
