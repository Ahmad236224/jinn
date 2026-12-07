<?php
/**
 * JINN theme — the storefront is the React app; WordPress only renders the
 * WooCommerce cart, checkout, order-received and account pages, on brand.
 */
if (!defined('ABSPATH')) {
    exit;
}

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('woocommerce');
    add_theme_support('html5', ['search-form', 'comment-form', 'gallery', 'caption', 'style', 'script']);
});

add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style('jinn-theme', get_stylesheet_uri(), [], wp_get_theme()->get('Version'));
});

/** URL on the React storefront. */
function jinn_store_url($path = '') {
    $base = function_exists('jinn_frontend_url') ? jinn_frontend_url() : home_url();
    return $base . $path;
}

/** Inline master wordmark (never retyped in a font). */
function jinn_logo() {
    echo file_get_contents(get_theme_file_path('logo.svg')); // phpcs:ignore WordPress.Security.EscapeOutput -- static theme asset.
}

/* Send shoppers to the React storefront for everything except Woo's own pages. */
add_action('template_redirect', function () {
    if (is_admin() || wp_doing_ajax() || is_preview()) {
        return;
    }
    if (function_exists('is_woocommerce') && (is_cart() || is_checkout() || is_account_page() || is_wc_endpoint_url())) {
        return;
    }
    if (function_exists('is_product') && is_product()) {
        wp_redirect(jinn_store_url('/product/' . get_post_field('post_name', get_queried_object_id())));
        exit;
    }
    if (function_exists('is_shop') && (is_shop() || is_product_taxonomy())) {
        wp_redirect(jinn_store_url('/shop'));
        exit;
    }
    if (is_front_page() || is_home() || is_404()) {
        wp_redirect(jinn_store_url('/'));
        exit;
    }
}, 20);

/* Many shoppers in Pakistan don't know their postcode — make it optional. */
add_filter('woocommerce_get_country_locale', function ($locale) {
    $locale['PK']['postcode']['required'] = false;
    return $locale;
});

/* Checkout: keep the form short and familiar for Pakistani shoppers. */
add_filter('woocommerce_checkout_fields', function ($fields) {
    unset($fields['billing']['billing_company'], $fields['shipping']['shipping_company']);
    if (isset($fields['billing']['billing_phone'])) {
        $fields['billing']['billing_phone']['required']    = true;
        $fields['billing']['billing_phone']['placeholder'] = '03XX XXXXXXX';
        $fields['billing']['billing_phone']['priority']    = 25;
    }
    return $fields;
});
