import { z } from "zod";
import { safeExternalUrl } from "@/lib/wedding-rules";

export const menuImageSchema = z.object({ url: z.string().max(5000).refine(v => Boolean(safeExternalUrl(v))), link_url: z.string().max(5000).refine(v => !v || Boolean(safeExternalUrl(v))).default(""), caption: z.string().max(200).default("") });
export type MenuImage = z.infer<typeof menuImageSchema>;
export const menuContentSchema = z.object({ title: z.string().trim().min(1).max(80), content: z.string().max(10000), images: z.array(menuImageSchema), link_url: z.string().max(5000).refine(v => !v || Boolean(safeExternalUrl(v))), link_label: z.string().max(80), media_type: z.enum(["photos", "none"]), media_size: z.enum(["small", "medium", "large"]), media_mode: z.enum(["grid", "carousel"]), media_position: z.enum(["above", "below", "left", "right"]), display_order: z.number().int().min(0), is_active: z.boolean() });
export type MenuContent = z.infer<typeof menuContentSchema>;
export function normalizeMenuImages(value: unknown, fallback = ""): MenuImage[] {
  const rows = Array.isArray(value) ? value : [];
  const images = rows.flatMap(row => { const parsed = menuImageSchema.safeParse(typeof row === "string" ? { url: row } : row); return parsed.success ? [parsed.data] : []; });
  if (images.length) return images;
  const legacy = menuImageSchema.safeParse({ url: fallback });
  return legacy.success ? [legacy.data] : [];
}
export const PAGE_SECTIONS = ["Capa", "Nossa História", "Onde e Quando", "Presentes", "RSVP", "Mural"] as const;
export function menuPageOrder(menus: { id: string; title: string; display_order: number }[]) { return [...PAGE_SECTIONS.slice(0, 3).map(title => ({ id: title, title })), ...[...menus].sort((a,b) => a.display_order-b.display_order), ...PAGE_SECTIONS.slice(3).map(title => ({ id: title, title }))]; }