use urlencoding::encode;

/// Helper struct for generating optimized HTML tags for ButtrBase CDN media.
pub struct MediaHelper;

impl MediaHelper {
    /// Generates a responsive <picture> tag with WebP/AVIF auto-negotiation.
    pub fn get_image_html(
        asset_id: &str,
        width: u32,
        quality: u32,
        alt: &str,
        class_name: &str,
    ) -> String {
        let base_url = format!("https://cdn.buttrbase.com/assets/{}", asset_id);
        let cls_attr = if !class_name.is_empty() {
            format!(" class=\"{}\"", class_name)
        } else {
            String::new()
        };

        format!(
            r#"<picture{}>
  <source srcset="{}?w={}&fmt=avif&q={}" type="image/avif" />
  <source srcset="{}?w={}&fmt=webp&q={}" type="image/webp" />
  <img src="{}?w={}&q={}" alt="{}" loading="lazy" decoding="async" />
</picture>"#,
            cls_attr, base_url, width, quality, base_url, width, quality, base_url, width, quality, alt
        )
    }

    /// Generates a <video> tag with optimized WebM/MP4 edge streams.
    pub fn get_video_html(
        asset_id: &str,
        resolution: &str,
        poster_quality: u32,
        autoplay: bool,
        loop_vid: bool,
        muted: bool,
        class_name: &str,
    ) -> String {
        let base_url = format!("https://cdn.buttrbase.com/video/{}", asset_id);
        let cls_attr = if !class_name.is_empty() {
            format!(" class=\"{}\"", class_name)
        } else {
            String::new()
        };

        let mut attrs = Vec::new();
        if autoplay {
            attrs.push("autoplay");
        }
        if loop_vid {
            attrs.push("loop");
        }
        if muted {
            attrs.push("muted");
        }
        attrs.push("playsinline");

        let attrs_str = attrs.join(" ");
        let space = if !attrs_str.is_empty() { " " } else { "" };

        format!(
            r#"<video{}{}{} poster="{}/poster.webp?q={}">
  <source src="{}?format=webm&res={}" type="video/webm" />
  <source src="{}?format=mp4&res={}" type="video/mp4" />
</video>"#,
            space, attrs_str, cls_attr, base_url, poster_quality, base_url, resolution, base_url, resolution
        )
    }

    /// Generates a dynamic OpenGraph image <meta> tag.
    pub fn get_og_meta(
        title: &str,
        subtitle: Option<&str>,
        theme: Option<&str>,
        logo_uuid: Option<&str>,
    ) -> String {
        let mut query_params = vec![format!("title={}", encode(title))];
        
        let t = theme.unwrap_or("dark");
        query_params.push(format!("theme={}", encode(t)));

        if let Some(sub) = subtitle {
            query_params.push(format!("subtitle={}", encode(sub)));
        }
        if let Some(logo) = logo_uuid {
            query_params.push(format!("logo={}", encode(logo)));
        }

        let query_string = query_params.join("&");
        format!(
            r#"<meta property="og:image" content="https://cdn.buttrbase.com/og-image?{}" />"#,
            query_string
        )
    }
}
