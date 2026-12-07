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
update_option('jinn_frontend_url', $cfg['frontend']);

// Same one-click setup as Settings → JINN → "Set up store".
require_once JINN_DIR . 'includes/setup.php';
$res = jinn_setup_store();
echo is_wp_error($res) ? 'ERROR ' . $res->get_error_message() . "\n" : "store set up\n";
echo 'permalinks: ' . get_option('permalink_structure') . "\n";

// Products
require_once JINN_DIR . 'includes/seed.php';
echo 'seeded products: ' . jinn_seed_products() . "\n";
echo "done\n";
