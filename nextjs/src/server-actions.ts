/**
 * Next.js Server Component Fetchers
 * These use native fetch() to take advantage of Next.js Data Cache and Revalidation
 */

export async function getButtrBasePosts(baseUrl: string, options?: { tags?: string[], revalidate?: number }) {
  const reqOptions: RequestInit = {};
  
  // Type cast to any to bypass standard RequestInit types missing Next.js specific extensions
  (reqOptions as any).next = {
    tags: options?.tags || ['buttrbase-blog'],
    revalidate: options?.revalidate || 3600 // Cache for 1 hour by default
  };
  
  const res = await fetch(`${baseUrl}/api/v2/blog/posts`, reqOptions);
  
  if (!res.ok) throw new Error('Failed to fetch ButtrBase posts');
  return res.json();
}

export async function getButtrBaseCustomVariables(baseUrl: string, keys: string[], options?: { tags?: string[], revalidate?: number }) {
  // Execute requests in parallel using native fetch for Edge caching
  const results = await Promise.all(
    keys.map(key => {
      const reqOptions: RequestInit = {};
      (reqOptions as any).next = {
        tags: options?.tags || ['buttrbase-vars', `buttrbase-var-${key}`],
        revalidate: options?.revalidate || 300 // Cache config for 5 mins by default
      };
      return fetch(`${baseUrl}/api/v2/custom-variables/${key}`, reqOptions).then(r => r.ok ? r.json() : null);
    })
  );

  const map: Record<string, any> = {};
  keys.forEach((key, i) => { if (results[i]) map[key] = results[i]; });
  return map;
}
