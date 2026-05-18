/**
 * ButtrBase Astro Image Service
 * Configured in astro.config.mjs:
 * image: { service: buttrbaseImageService() }
 */
export function buttrbaseImageService() {
  return {
    getURL(options: any) {
      const assetId = options.src;
      // Skip if it's already an external HTTP URL
      if (assetId.startsWith('http')) return assetId;
      
      return `https://cdn.buttrbase.com/assets/${assetId}?w=${options.width}&fmt=${options.format || 'webp'}&q=${options.quality || 80}`;
    },
    parseURL(url: URL) {
      return { src: url.pathname.split('/').pop() || '', width: 800 };
    },
    getHTMLAttributes(options: any) {
      return {
        src: this.getURL(options),
        width: options.width,
        height: options.height,
        loading: options.loading || 'lazy',
        decoding: options.decoding || 'async',
      };
    }
  };
}
