import { AGENCY_CONFIG } from "@/data/portfolio";

export function formatDZD(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(amount).replace(/\u202f|\u00a0/g, " ")} DA`;
}

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${AGENCY_CONFIG.whatsappNumber}?text=${encoded}`;
}
