/**
 * Video Utilities for SmartLearn Platform
 * Parses video URLs, extracts YouTube embed URLs, identifies direct MP4s,
 * and determines fallback embedding requirements.
 */

/**
 * Extracts YouTube video ID from various YouTube URL formats:
 * - https://www.youtube.com/watch?v=ID
 * - https://youtube.com/watch?v=ID&t=10s
 * - https://youtu.be/ID
 * - https://www.youtube.com/embed/ID
 * - https://m.youtube.com/watch?v=ID
 * - https://www.youtube.com/shorts/ID
 *
 * @param {string} url - Target URL to parse
 * @returns {string|null} - 11-character YouTube video ID or null
 */
export function extractYouTubeVideoId(url) {
  if (!url || typeof url !== 'string') return null;

  const trimmed = url.trim();

  // Common YouTube URL regex capturing 11-char ID
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i;
  const match = trimmed.match(regExp);

  return match && match[1] ? match[1] : null;
}

/**
 * Checks if a URL points directly to an MP4 video file.
 *
 * @param {string} url - Target URL
 * @returns {boolean}
 */
export function isDirectMp4Url(url) {
  if (!url || typeof url !== 'string') return false;
  const cleanUrl = url.trim().toLowerCase();
  // Matches .mp4 at end or followed by query string/hash
  return /\.mp4($|[?#])/i.test(cleanUrl);
}

/**
 * Analyzes a resource URL and returns embed details.
 *
 * @param {string} url - Target URL to analyze
 * @returns {{
 *   type: 'youtube' | 'mp4' | 'fallback',
 *   embedUrl: string | null,
 *   rawUrl: string | null,
 *   videoId: string | null
 * }}
 */
export function getVideoEmbedInfo(url) {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return {
      type: 'fallback',
      embedUrl: null,
      rawUrl: null,
      videoId: null
    };
  }

  const trimmed = url.trim();

  // 1. YouTube links: convert to https://www.youtube.com/embed/ID
  const ytId = extractYouTubeVideoId(trimmed);
  if (ytId) {
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytId}`,
      rawUrl: trimmed,
      videoId: ytId
    };
  }

  // 2. Direct MP4 links
  if (isDirectMp4Url(trimmed)) {
    return {
      type: 'mp4',
      embedUrl: trimmed,
      rawUrl: trimmed,
      videoId: null
    };
  }

  // 3. Unrecognized or non-embeddable links -> Fallback
  return {
    type: 'fallback',
    embedUrl: null,
    rawUrl: trimmed,
    videoId: null
  };
}
