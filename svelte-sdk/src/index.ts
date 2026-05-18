import { writable, derived } from 'svelte/store';
import type { ButtrBaseClient } from '@buttrbase/js-sdk';

export function createButtrBaseStore(client: ButtrBaseClient) {
  const posts = writable<any[]>([]);
  const loading = writable(false);
  const error = writable<any>(null);

  async function loadPosts(params?: any) {
    loading.set(true);
    try {
      const data = await client.blog.listPosts(params);
      posts.set(data);
    } catch (e) {
      error.set(e);
    } finally {
      loading.set(false);
    }
  }

  return {
    posts: { subscribe: posts.subscribe },
    loading: { subscribe: loading.subscribe },
    error: { subscribe: error.subscribe },
    loadPosts
  };
}

export function getImageUrl(assetId: string, width = 800, format = 'webp') {
    return `https://cdn.buttrbase.com/assets/${assetId}?w=${width}&fmt=${format}`;
}
