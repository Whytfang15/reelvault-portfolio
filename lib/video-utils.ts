export type VideoType = 'youtube' | 'vimeo' | 'gdrive' | 'direct' | 'unknown';

export interface ParsedVideo {
  type: VideoType;
  id?: string;
  embedUrl: string;
  defaultThumbnail?: string;
}

export function parseVideoUrl(url: string): ParsedVideo {
  if (!url || typeof url !== 'string') {
    return { type: 'unknown', embedUrl: '' };
  }

  const cleanUrl = url.trim();

  // YouTube detection (youtube.com, youtu.be, youtube.com/shorts, m.youtube.com)
  const ytMatch = cleanUrl.match(
    /(?:https?:\/\/)?(?:(?:www|m)\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1];
    return {
      type: 'youtube',
      id,
      embedUrl: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`,
      defaultThumbnail: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
    };
  }

  // Vimeo detection
  const vimeoMatch = cleanUrl.match(/(?:https?:\/\/)?(?:www\.)?vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|video\/|)(\d+)/);
  if (vimeoMatch && (vimeoMatch[3] || vimeoMatch[2])) {
    const id = vimeoMatch[3] || vimeoMatch[2];
    return {
      type: 'vimeo',
      id,
      embedUrl: `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0&portrait=0`,
    };
  }

  // Google Drive detection
  const gdriveMatch = cleanUrl.match(/(?:https?:\/\/)?(?:drive\.google\.com\/(?:file\/d\/|open\?id=))([a-zA-Z0-9_-]+)/);
  if (gdriveMatch && gdriveMatch[1]) {
    const id = gdriveMatch[1];
    return {
      type: 'gdrive',
      id,
      embedUrl: `https://drive.google.com/file/d/${id}/preview`,
    };
  }

  // Direct video detection (.mp4, .webm, .ogg)
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(cleanUrl)) {
    return {
      type: 'direct',
      embedUrl: cleanUrl,
    };
  }

  // Fallback: check if already an embed link or iframe url
  if (cleanUrl.includes('youtube.com/embed') || cleanUrl.includes('player.vimeo.com')) {
    return {
      type: cleanUrl.includes('youtube') ? 'youtube' : 'vimeo',
      embedUrl: cleanUrl,
    };
  }

  return {
    type: 'unknown',
    embedUrl: cleanUrl,
  };
}
