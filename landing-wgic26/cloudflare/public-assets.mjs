// public/ contains working documents and database exports unrelated to the
// website. Publish only website media and the actual downloadable templates.
export function isPublicAsset(relative) {
  const name = relative.replaceAll('\\', '/');
  if (/\.(png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|eot|mp4|webm|mp3|webmanifest)$/i.test(name)) return true;
  if (/^docs\/[^/]+\.pptx$/i.test(name)) return true;
  if (/^pdf\/.+\.pdf$/i.test(name)) return true;
  return false;
}
