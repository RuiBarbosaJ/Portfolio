import { renderMonogram } from "@/lib/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

/** Favicon: monograma "RB" branco sobre preto. */
export default async function Icon() {
  return renderMonogram(size.width);
}
