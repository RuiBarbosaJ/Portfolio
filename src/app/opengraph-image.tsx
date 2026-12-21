import { renderSocialImage, socialImageAlt, socialImageSize } from "@/lib/og";

export const alt = socialImageAlt;
export const size = socialImageSize;
export const contentType = "image/png";

export default async function OpengraphImage() {
  return renderSocialImage();
}
