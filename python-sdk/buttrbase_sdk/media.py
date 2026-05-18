
import urllib.parse

class MediaHelper:
    """Helper class for generating optimized HTML tags for ButtrBase CDN media."""
    
    @staticmethod
    def get_image_html(asset_id, width=800, quality=80, alt="ButtrBase Asset", class_name=""):
        """Generates a responsive <picture> tag with WebP/AVIF auto-negotiation."""
        base_url = f"https://cdn.buttrbase.com/assets/{asset_id}"
        cls_attr = f' class="{class_name}"' if class_name else ''
        
        return f"""<picture{cls_attr}>
  <source srcset="{base_url}?w={width}&fmt=avif&q={quality}" type="image/avif" />
  <source srcset="{base_url}?w={width}&fmt=webp&q={quality}" type="image/webp" />
  <img src="{base_url}?w={width}&q={quality}" alt="{alt}" loading="lazy" decoding="async" />
</picture>"""

    @staticmethod
    def get_video_html(asset_id, resolution="1080p", poster_quality=80, autoplay=False, loop=False, muted=False, class_name=""):
        """Generates a <video> tag with optimized WebM/MP4 edge streams."""
        base_url = f"https://cdn.buttrbase.com/video/{asset_id}"
        cls_attr = f' class="{class_name}"' if class_name else ''
        attrs = " ".join(filter(None, [
            "autoplay" if autoplay else "",
            "loop" if loop else "",
            "muted" if muted else "",
            "playsinline"
        ]))
        
        return f"""<video {attrs}{cls_attr} poster="{base_url}/poster.webp?q={poster_quality}">
  <source src="{base_url}?format=webm&res={resolution}" type="video/webm" />
  <source src="{base_url}?format=mp4&res={resolution}" type="video/mp4" />
</video>"""

    @staticmethod
    def get_og_meta(title, subtitle=None, theme="dark", logo_uuid=None):
        """Generates a dynamic OpenGraph image <meta> tag."""
        params = {"title": title, "theme": theme}
        if subtitle:
            params["subtitle"] = subtitle
        if logo_uuid:
            params["logo"] = logo_uuid
            
        url = f"https://cdn.buttrbase.com/og-image?{urllib.parse.urlencode(params)}"
        return f'<meta property="og:image" content="{url}" />'
