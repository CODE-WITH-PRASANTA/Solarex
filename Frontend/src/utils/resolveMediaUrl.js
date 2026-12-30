const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || "").trim().replace(/\/+$/, "");

/**
 * Resolve any media URL directly to Cloudflare R2 CDN (never through the Backend API).
 * Handles:
 *  - Already full R2 or external https:// URLs
 *  - Legacy http://localhost:<port>/uploads/... URLs
 *  - Relative /uploads/... or uploads/... paths
 */
export function resolveMediaUrl(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }

  // Rewrite legacy localhost/uploads/... URLs directly to R2 CDN
  const legacyMatch = trimmed.match(/^https?:\/\/localhost(?::\d+)?(\/uploads\/.+)$/i);
  if (legacyMatch && R2_PUBLIC_URL) {
    return `${R2_PUBLIC_URL}${legacyMatch[1]}`;
  }

  // Already an absolute external / R2 URL
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  // Relative /uploads/... path
  if (trimmed.startsWith("/uploads/") && R2_PUBLIC_URL) {
    return `${R2_PUBLIC_URL}${trimmed}`;
  }

  if (trimmed.startsWith("uploads/") && R2_PUBLIC_URL) {
    return `${R2_PUBLIC_URL}/${trimmed}`;
  }

  return trimmed;
}
