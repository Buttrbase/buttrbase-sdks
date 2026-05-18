/**
 * ButtrBase Remix Integration
 */

export function getButtrBaseImageUrl(assetId: string, options?: { width?: number; quality?: number; format?: 'webp' | 'avif' }) {
  const params = new URLSearchParams();
  if (options?.width) params.append('w', options.width.toString());
  if (options?.quality) params.append('q', options.quality.toString());
  params.append('fmt', options?.format || 'webp');
  
  return `https://cdn.buttrbase.com/assets/${assetId}?${params.toString()}`;
}

export async function fetchButtrBasePosts(baseUrl: string, request: Request) {
  // Pass through relevant headers (like caching/ETags) from the Remix request
  const res = await fetch(`${baseUrl}/api/v2/blog/posts`, {
    headers: {
      'Accept': 'application/json',
      // Forward client IP or other context if needed
    }
  });
  if (!res.ok) throw new Error('Failed to fetch ButtrBase posts');
  return res.json();
}
