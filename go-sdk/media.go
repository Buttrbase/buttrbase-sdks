package buttrbasesdk

import (
	"fmt"
	"net/url"
	"strings"
)

// GetImageHTML generates a responsive <picture> tag with WebP/AVIF auto-negotiation.
func GetImageHTML(assetID string, width int, quality int, alt, className string) string {
	baseURL := fmt.Sprintf("https://cdn.buttrbase.com/assets/%s", assetID)
	clsAttr := ""
	if className != "" {
		clsAttr = fmt.Sprintf(` class="%s"`, className)
	}

	return fmt.Sprintf(`<picture%s>
  <source srcset="%s?w=%d&fmt=avif&q=%d" type="image/avif" />
  <source srcset="%s?w=%d&fmt=webp&q=%d" type="image/webp" />
  <img src="%s?w=%d&q=%d" alt="%s" loading="lazy" decoding="async" />
</picture>`, clsAttr, baseURL, width, quality, baseURL, width, quality, baseURL, width, quality, alt)
}

// GetVideoHTML generates a <video> tag with optimized WebM/MP4 edge streams.
func GetVideoHTML(assetID, resolution string, posterQuality int, autoplay, loop, muted bool, className string) string {
	baseURL := fmt.Sprintf("https://cdn.buttrbase.com/video/%s", assetID)
	clsAttr := ""
	if className != "" {
		clsAttr = fmt.Sprintf(` class="%s"`, className)
	}

	var attrs []string
	if autoplay {
		attrs = append(attrs, "autoplay")
	}
	if loop {
		attrs = append(attrs, "loop")
	}
	if muted {
		attrs = append(attrs, "muted")
	}
	attrs = append(attrs, "playsinline")

	return fmt.Sprintf(`<video %s%s poster="%s/poster.webp?q=%d">
  <source src="%s?format=webm&res=%s" type="video/webm" />
  <source src="%s?format=mp4&res=%s" type="video/mp4" />
</video>`, strings.Join(attrs, " "), clsAttr, baseURL, posterQuality, baseURL, resolution, baseURL, resolution)
}

// GetOGMeta generates a dynamic OpenGraph image <meta> tag.
func GetOGMeta(title, subtitle, theme, logoUUID string) string {
	q := url.Values{}
	q.Add("title", title)
	if theme != "" {
		q.Add("theme", theme)
	} else {
		q.Add("theme", "dark")
	}
	if subtitle != "" {
		q.Add("subtitle", subtitle)
	}
	if logoUUID != "" {
		q.Add("logo", logoUUID)
	}

	return fmt.Sprintf(`<meta property="og:image" content="https://cdn.buttrbase.com/og-image?%s" />`, q.Encode())
}
