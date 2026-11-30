export type GalleryPhoto = {
  publicId: string;
  version: number;
  format: string;
  width: number;
  height: number;
  bytes: number;
};

type ImageVariant = "thumbnail" | "preview";

// Keep a small, fixed set of sizes to reuse Cloudinary's cached derivatives.
export const thumbnailWidths = [400, 640, 960] as const;
export const previewWidths = [960, 1280, 1920] as const;

export function galleryImageUrl(
  cloudName: string,
  photo: GalleryPhoto,
  width: number,
  variant: ImageVariant,
) {
  const size = Math.min(width, photo.width);
  const resize = variant === "thumbnail"
    ? `c_fill,g_auto,w_${size},h_${Math.round(size * 3 / 4)}`
    : `c_limit,w_${size}`;
  const publicId = photo.publicId.split("/").map(encodeURIComponent).join("/");

  return `https://res.cloudinary.com/${encodeURIComponent(cloudName)}/image/upload/${resize},f_auto,q_auto/v${photo.version}/${publicId}.${photo.format}`;
}

export function galleryImageSrcSet(
  cloudName: string,
  photo: GalleryPhoto,
  variant: ImageVariant,
) {
  const widths = variant === "thumbnail" ? thumbnailWidths : previewWidths;
  const candidates = [...new Set(widths.map((width) => Math.min(width, photo.width)))];
  return candidates
    .map((width) => `${galleryImageUrl(cloudName, photo, width, variant)} ${width}w`)
    .join(", ");
}
