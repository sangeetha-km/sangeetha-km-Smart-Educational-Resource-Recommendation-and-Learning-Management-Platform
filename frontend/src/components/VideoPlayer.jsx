import React from 'react';
import { ExternalLink, VideoOff, AlertCircle } from 'lucide-react';
import { getVideoEmbedInfo } from '../utils/videoUtils';

/**
 * VideoPlayer Component
 * Renders:
 * - YouTube videos inside a responsive 16:9 <iframe> with allowFullScreen
 * - Direct MP4 files inside a <video controls> tag
 * - Fallback with "Open in new tab" button when links cannot be embedded
 */
export default function VideoPlayer({ url, title, autoPlay = false, className = '' }) {
  const { type, embedUrl, rawUrl } = getVideoEmbedInfo(url);

  // 1. YouTube <iframe> Player
  if (type === 'youtube' && embedUrl) {
    // Add autoplay param if specified
    const fullEmbedSrc = autoPlay ? `${embedUrl}?autoplay=1&rel=0` : `${embedUrl}?rel=0`;

    return (
      <div className={`relative w-full aspect-video rounded-xl overflow-hidden bg-black shadow-inner ${className}`}>
        <iframe
          src={fullEmbedSrc}
          title={title || 'Embedded YouTube Video Player'}
          className="absolute inset-0 h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  // 2. Direct MP4 <video controls> Player
  if (type === 'mp4' && rawUrl) {
    return (
      <div className={`relative w-full aspect-video rounded-xl overflow-hidden bg-black shadow-inner flex items-center justify-center ${className}`}>
        <video
          controls
          className="h-full w-full object-contain"
          src={rawUrl}
          autoPlay={autoPlay}
          playsInline
        >
          Your browser does not support the video tag.
        </video>
      </div>
    );
  }

  // 3. Fallback for non-embeddable links or missing URLs
  return (
    <div className={`relative w-full aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800 p-6 flex flex-col items-center justify-center text-center text-white shadow-inner ${className}`}>
      <div className="h-14 w-14 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-3">
        {rawUrl ? <ExternalLink className="h-7 w-7" /> : <VideoOff className="h-7 w-7 text-slate-500" />}
      </div>

      <h4 className="text-sm font-semibold text-slate-200 mb-1 line-clamp-1 max-w-md">
        {title || 'External Video Content'}
      </h4>

      <p className="text-xs text-slate-400 max-w-sm mb-4 leading-relaxed">
        {rawUrl
          ? 'This video source cannot be embedded directly inside the page. You can open and watch it in a new tab.'
          : 'No streaming URL is available for this resource.'}
      </p>

      {rawUrl ? (
        <a
          href={rawUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 active:scale-95 transition"
        >
          <span>Open in new tab</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      ) : (
        <span className="text-xs text-slate-500 flex items-center gap-1.5">
          <AlertCircle className="h-3.5 w-3.5" />
          Resource link missing
        </span>
      )}
    </div>
  );
}
