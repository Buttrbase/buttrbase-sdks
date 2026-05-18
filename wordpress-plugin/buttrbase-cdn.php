<?php
/**
 * Plugin Name: ButtrBase Edge CDN & Media Optimizer
 * Description: Automatically offloads image optimization to the ButtrBase Global Edge CDN. Replaces slow local media serving with sub-millisecond WebP/AVIF delivery.
 * Version: 1.0.0
 * Author: ButtrBase
 * Author URI: https://buttrbase.com
 */

if (!defined('ABSPATH')) {
    exit; // Exit if accessed directly
}

class ButtrBase_CDN {
    private $cdn_base_url = 'https://cdn.buttrbase.com/wp-proxy/';
    
    public function __construct() {
        // Intercept Attachment URLs
        add_filter('wp_get_attachment_url', array($this, 'rewrite_attachment_url'), 10, 2);
        
        // Intercept Content Images (the_content)
        add_filter('the_content', array($this, 'rewrite_content_images'));
        
        // Add srcset support
        add_filter('wp_calculate_image_srcset', array($this, 'rewrite_srcset'), 10, 5);
    }

    public function rewrite_attachment_url($url, $post_id) {
        $upload_dir = wp_upload_dir();
        $base_url = $upload_dir['baseurl'];
        
        // If the URL is a local upload, rewrite it to our CDN
        if (strpos($url, $base_url) !== false) {
            $path = str_replace($base_url, '', $url);
            // Append format parameters for Edge Auto-Negotiation
            return $this->cdn_base_url . ltrim($path, '/') . '?fmt=webp&q=80';
        }
        return $url;
    }

    public function rewrite_content_images($content) {
        $upload_dir = wp_upload_dir();
        $base_url = $upload_dir['baseurl'];
        
        // Replace inline image src tags pointing to local uploads
        $content = str_replace($base_url, $this->cdn_base_url, $content);
        return $content;
    }

    public function rewrite_srcset($sources, $size_array, $image_src, $image_meta, $attachment_id) {
        if (!is_array($sources)) return $sources;
        
        $upload_dir = wp_upload_dir();
        $base_url = $upload_dir['baseurl'];

        foreach ($sources as &$source) {
            if (strpos($source['url'], $base_url) !== false) {
                $path = str_replace($base_url, '', $source['url']);
                $source['url'] = $this->cdn_base_url . ltrim($path, '/') . '?w=' . $source['value'] . '&fmt=webp';
            }
        }
        return $sources;
    }
}

// Initialize the plugin
new ButtrBase_CDN();
