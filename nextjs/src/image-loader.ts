/**
 * Custom Next.js Image Loader for ButtrBase Global Asset CDN
 * 
 * Usage in next.config.js:
 * images: {
 *   loader: 'custom',
 *   loaderFile: './node_modules/@buttrbase/nextjs/dist/image-loader.js',
 * }
 */
export default function buttrbaseImageLoader({ src, width, quality }: { src: string, width: number, quality?: number }) {
  // If the src is already a full URL, return it
  if (src.startsWith('http')) return src;
  
  // Otherwise, assume src is an asset ID and route to ButtrBase CDN
  return `https://cdn.buttrbase.com/assets/${src}?w=${width}&q=${quality || 80}&fmt=webp`;
}
