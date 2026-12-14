import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — VECTORA DIGITAL",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-full bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {children}
    </div>
  );
}
