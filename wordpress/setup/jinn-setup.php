<?php
/**
 * One-off local installer for the JINN WordPress back end.
 * Copy into the WordPress root next to jinn-setup.json, call it from localhost
 * with ?step=install, ?step=plugins, then ?step=store — and delete both files.
 */
if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true)) {
    http_response_code(403);
    exit('Local only.');
}
header('Content-Type: text/plain; charset=utf-8');
set_time_limit(900);

$cfg  = json_decode((string) file_get_contents(__DIR__ . '/jinn-setup.json'), true);
$step = $_GET['step'] ?? '';
if (!$cfg || !in_array($step, ['install', 'plugins', 'store'], true)) {
    exit('Missing config or step.');
}

if ($step === 'install') {
    define('WP_INSTALLING', true);
    require __DIR__ . '/wp-load.php';
    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    if (is_blog_installed()) {
        exit("already installed\n");
    }
    $r = wp_install('JINN', $cfg['user'], $cfg['email'], false, '', wp_slash($cfg['pass']));
    update_option('blogdescription', 'Premium menswear');
    update_option('timezone_string', 'Asia/Karachi');
    wp_delete_post(1, true); // "Hello world"
    wp_delete_post(2, true); // Sample page
    echo 'installed, user ' . (int) $r['user_id'] . "\n";
    exit;
}

require __DIR__ . '/wp-load.php';
require_once ABSPATH . 'wp-admin/includes/plugin.php';

if ($step === 'plugins') {
    foreach (['woocommerce/woocommerce.php', 'jinn-headless/jinn-headless.php'] as $plugin) {
        $res = activate_plugin($plugin);
        echo $plugin . ': ' . (is_wp_error($res) ? 'ERROR ' . $res->get_error_message() : 'active') . "\n";
    }
    switch_theme('jinn');
    echo 'theme: ' . get_stylesheet() . "\n";
    exit;
}

/* ── step=store ─────────────────────────────────────────── */
if (!class_exists('WooCommerce')) {
    exit("WooCommerce not loaded\n");
}
WC_Install::install();
WC_Install::create_pages();

$opts = [
    // Store basics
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
    // JINN
    'jinn_frontend_url'                         => $cfg['frontend'],
    'blog_public'                               => 0,
];
foreach ($opts as $k => $v) {
    update_option($k, $v);
}
echo "options set\n";

// Classic cart/checkout shortcodes: render predictably inside the JINN theme.
wp_update_post(['ID' => wc_get_page_id('cart'), 'post_content' => '<!-- wp:shortcode -->[woocommerce_cart]<!-- /wp:shortcode -->']);
wp_update_post(['ID' => wc_get_page_id('checkout'), 'post_content' => '<!-- wp:shortcode -->[woocommerce_checkout]<!-- /wp:shortcode -->']);
wp_update_post(['ID' => wc_get_page_id('checkout'), 'post_title' => 'Checkout']);
echo "pages ready\n";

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
echo "shipping zone ready\n";

// Pretty permalinks (the REST API and Woo endpoints need them)
global $wp_rewrite;
$wp_rewrite->set_permalink_structure('/%postname%/');
require_once ABSPATH . 'wp-admin/includes/misc.php';
save_mod_rewrite_rules();
// Don't flush here: this request registered endpoints before the structure changed.
// Deleting the cache makes WordPress rebuild complete rules (incl. Woo endpoints) on the next request.
delete_option('rewrite_rules');
echo "permalinks: " . get_option('permalink_structure') . "\n";

// Products
require_once JINN_DIR . 'includes/seed.php';
echo 'seeded products: ' . jinn_seed_products() . "\n";
echo "done\n";
