<?php
/**
 * One-click store setup (Settings → JINN → "Set up store").
 * Configures WooCommerce the way the JINN storefront expects:
 * PKR prices, Pakistan-only delivery, cash on delivery, guest checkout,
 * classic cart/checkout pages, pretty permalinks and the JINN theme.
 * Safe to run again: the delivery zone is only created once.
 */
if (!defined('ABSPATH')) {
    exit;
}

function jinn_setup_store() {
    if (!class_exists('WooCommerce')) {
        return new WP_Error('jinn_no_wc', 'WooCommerce must be installed and active.');
    }
    WC_Install::create_pages(); // only creates pages that are missing

    $opts = [
        // Store basics
        'timezone_string'                           => 'Asia/Karachi',
        'woocommerce_default_country'               => 'PK',
        'woocommerce_currency'                      => 'PKR',
        'woocommerce_currency_pos'                  => 'left_space',
        'woocommerce_price_thousand_sep'            => ',',
        'woocommerce_price_decimal_sep'             => '.',
        'woocommerce_price_num_decimals'            => 0,
        'woocommerce_allowed_countries'             => 'specific',
        'woocommerce_specific_allowed_countries'    => ['PK'],
        'woocommerce_ship_to_countries'             => '',
        'woocommerce_calc_taxes'                    => 'no',
        'woocommerce_weight_unit'                   => 'kg',
        'woocommerce_dimension_unit'                => 'cm',
        // Checkout
        'woocommerce_enable_guest_checkout'         => 'yes',
        'woocommerce_enable_checkout_login_reminder' => 'yes',
        'woocommerce_enable_signup_and_login_from_checkout' => 'yes',
        'woocommerce_enable_myaccount_registration' => 'yes',
        'woocommerce_registration_generate_password' => 'yes',
        'woocommerce_cart_redirect_after_add'       => 'no',
        'woocommerce_enable_ajax_add_to_cart'       => 'no',
        // Live store, no onboarding nags
        'woocommerce_coming_soon'                   => 'no',
        'woocommerce_store_pages_only'              => 'no',
        'woocommerce_onboarding_profile'            => ['skipped' => true],
        'woocommerce_task_list_hidden'              => 'yes',
        'woocommerce_task_list_complete'            => 'yes',
        'woocommerce_show_marketplace_suggestions'  => 'no',
        'woocommerce_allow_tracking'                => 'no',
        'woocommerce_analytics_enabled'             => 'yes',
        // Payment: cash on delivery
        'woocommerce_cod_settings'                  => [
            'enabled'            => 'yes',
            'title'              => 'Cash on delivery',
            'description'        => 'Pay in cash when your order arrives.',
            'instructions'       => 'Please keep the exact amount ready. Our courier will call before delivery.',
            'enable_for_methods' => [],
            'enable_for_virtual' => 'yes',
        ],
        // Customers shop on the React site; keep this WordPress out of search results.
        'blog_public'                               => 0,
    ];
    foreach ($opts as $k => $v) {
        update_option($k, $v);
    }

    // Classic cart/checkout shortcodes: render predictably inside the JINN theme.
    wp_update_post(['ID' => wc_get_page_id('cart'), 'post_content' => '<!-- wp:shortcode -->[woocommerce_cart]<!-- /wp:shortcode -->']);
    wp_update_post(['ID' => wc_get_page_id('checkout'), 'post_title' => 'Checkout', 'post_content' => '<!-- wp:shortcode -->[woocommerce_checkout]<!-- /wp:shortcode -->']);

    // Delivery: Pakistan — Rs. 250 standard, free over Rs. 10,000
    $has_zone = false;
    foreach (WC_Shipping_Zones::get_zones() as $z) {
        if ($z['zone_name'] === 'Pakistan') {
            $has_zone = true;
        }
    }
    if (!$has_zone) {
        $zone = new WC_Shipping_Zone();
        $zone->set_zone_name('Pakistan');
        $zone->add_location('PK', 'country');
        $zone->save();
        $flat = $zone->add_shipping_method('flat_rate');
        update_option("woocommerce_flat_rate_{$flat}_settings", ['title' => 'Standard delivery (3–5 working days)', 'tax_status' => 'none', 'cost' => '250']);
        $free = $zone->add_shipping_method('free_shipping');
        update_option("woocommerce_free_shipping_{$free}_settings", ['title' => 'Free delivery (3–5 working days)', 'requires' => 'min_amount', 'min_amount' => '10000', 'ignore_discounts' => 'no']);
        WC_Cache_Helper::get_transient_version('shipping', true);
    }

    // The storefront calls /wp-json/…, which needs pretty permalinks.
    if (!get_option('permalink_structure')) {
        global $wp_rewrite;
        $wp_rewrite->set_permalink_structure('/%postname%/');
        require_once ABSPATH . 'wp-admin/includes/misc.php';
        save_mod_rewrite_rules();
    }
    // Rebuilt on the next request, with WooCommerce's endpoints included.
    delete_option('rewrite_rules');

    if (get_stylesheet() !== 'jinn' && wp_get_theme('jinn')->exists()) {
        switch_theme('jinn');
    }
    return true;
}
