<?php
/**
 * Plugin Name: JINN Headless
 * Description: Connects WooCommerce to the JINN React storefront — CORS, Black Edition category, JINN product fields in the Store API, bag-to-checkout handoff, newsletter endpoint and demo product seeding.
 * Version:     1.0.0
 * Requires Plugins: woocommerce
 * Author:      JINN
 * Text Domain: jinn
 */

if (!defined('ABSPATH')) {
    exit;
}

define('JINN_VERSION', '1.0.0');
define('JINN_DIR', plugin_dir_path(__FILE__));
define('JINN_URL', plugin_dir_url(__FILE__));

/* ─────────────────────────────────────────────────────────────
 * Settings
 * ───────────────────────────────────────────────────────────── */
function jinn_frontend_url() {
    return untrailingslashit(get_option('jinn_frontend_url', 'http://localhost:5173'));
}

/* ─────────────────────────────────────────────────────────────
 * Activation: product categories used by the storefront
 * ───────────────────────────────────────────────────────────── */
register_activation_hook(__FILE__, 'jinn_activate');
function jinn_activate() {
    if (!taxonomy_exists('product_cat')) {
        return; // WooCommerce not active yet; categories are created when seeding.
    }
    jinn_ensure_categories();
}

function jinn_ensure_categories() {
    $cats = [
        'trousers'      => 'Trousers',
        'hoodies'       => 'Hoodies',
        'sets'          => 'Sets',
        'core'          => 'Core Collection',
        'black-edition' => 'Black Edition',
    ];
    $ids = [];
    foreach ($cats as $slug => $name) {
        $term = get_term_by('slug', $slug, 'product_cat');
        if (!$term) {
            $res  = wp_insert_term($name, 'product_cat', ['slug' => $slug]);
            $ids[$slug] = is_wp_error($res) ? 0 : (int) $res['term_id'];
        } else {
            $ids[$slug] = (int) $term->term_id;
        }
    }
    return $ids;
}

/* ─────────────────────────────────────────────────────────────
 * CORS for the React app (REST API only)
 * ───────────────────────────────────────────────────────────── */
add_action('rest_api_init', function () {
    remove_filter('rest_pre_serve_request', 'rest_send_cors_headers');
    add_filter('rest_pre_serve_request', function ($value) {
        $origin  = get_http_origin();
        $allowed = array_filter(array_map(fn($o) => untrailingslashit(trim($o)), explode(',', jinn_frontend_url() . ',' . get_option('jinn_extra_origins', ''))));
        if ($origin && in_array(untrailingslashit($origin), $allowed, true)) {
            header('Access-Control-Allow-Origin: ' . esc_url_raw($origin));
            header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
            header('Access-Control-Allow-Headers: Content-Type');
            header('Vary: Origin');
        }
        return $value;
    });
}, 15);

/* ─────────────────────────────────────────────────────────────
 * JINN product fields (admin) — style no., colour, tagline,
 * details, Black Edition run size
 * ───────────────────────────────────────────────────────────── */
add_action('woocommerce_product_options_general_product_data', function () {
    echo '<div class="options_group">';
    woocommerce_wp_text_input(['id' => '_jinn_style', 'label' => 'JINN style no.', 'placeholder' => 'STYLE 001', 'desc_tip' => true, 'description' => 'Shown as label metadata, e.g. STYLE 001 / BLACK.']);
    woocommerce_wp_text_input(['id' => '_jinn_colour', 'label' => 'Colour name', 'placeholder' => 'Obsidian']);
    woocommerce_wp_text_input(['id' => '_jinn_tagline', 'label' => 'Tagline', 'placeholder' => 'Designed for presence.']);
    woocommerce_wp_textarea_input(['id' => '_jinn_details', 'label' => 'Details (one per line)']);
    woocommerce_wp_text_input(['id' => '_jinn_run', 'label' => 'Edition run (Black Edition)', 'type' => 'number', 'custom_attributes' => ['min' => 0], 'desc_tip' => true, 'description' => 'Numbered run size, e.g. 150. Leave empty for core pieces.']);
    echo '</div>';
});

add_action('woocommerce_admin_process_product_object', function ($product) {
    foreach (['_jinn_style', '_jinn_colour', '_jinn_tagline', '_jinn_run'] as $key) {
        if (isset($_POST[$key])) { // phpcs:ignore WordPress.Security.NonceVerification -- Woo verifies the product nonce.
            $product->update_meta_data($key, sanitize_text_field(wp_unslash($_POST[$key])));
        }
    }
    if (isset($_POST['_jinn_details'])) { // phpcs:ignore WordPress.Security.NonceVerification
        $product->update_meta_data('_jinn_details', sanitize_textarea_field(wp_unslash($_POST['_jinn_details'])));
    }
});

/* Expose those fields to the public Store API as extensions.jinn */
add_action('woocommerce_blocks_loaded', function () {
    if (!function_exists('woocommerce_store_api_register_endpoint_data')) {
        return;
    }
    woocommerce_store_api_register_endpoint_data([
        'endpoint'        => \Automattic\WooCommerce\StoreApi\Schemas\V1\ProductSchema::IDENTIFIER,
        'namespace'       => 'jinn',
        'data_callback'   => function ($product) {
            $details = trim((string) $product->get_meta('_jinn_details'));
            $run     = (int) $product->get_meta('_jinn_run');
            // The Store API only lists taxonomy attributes, so expose the custom "Size" attribute here.
            $sizes   = array_values(array_filter(array_map('trim', preg_split('/[|,]/', (string) $product->get_attribute('Size')))));
            return [
                'style'   => (string) $product->get_meta('_jinn_style'),
                'colour'  => (string) $product->get_meta('_jinn_colour'),
                'tagline' => (string) $product->get_meta('_jinn_tagline'),
                'details' => $details === '' ? [] : array_values(array_filter(array_map('trim', explode("\n", $details)))),
                'run'     => $run > 0 ? $run : null,
                'sizes'   => $sizes,
            ];
        },
        'schema_callback' => function () {
            return [
                'style'   => ['type' => 'string', 'readonly' => true],
                'colour'  => ['type' => 'string', 'readonly' => true],
                'tagline' => ['type' => 'string', 'readonly' => true],
                'details' => ['type' => 'array', 'items' => ['type' => 'string'], 'readonly' => true],
                'run'     => ['type' => ['integer', 'null'], 'readonly' => true],
                'sizes'   => ['type' => 'array', 'items' => ['type' => 'string'], 'readonly' => true],
            ];
        },
        'schema_type'     => ARRAY_A,
    ]);
});

/* ─────────────────────────────────────────────────────────────
 * Bag → WooCommerce checkout handoff
 * React sends: /?jinn_cart=ID:QTY:SIZE,ID:QTY:SIZE
 * ───────────────────────────────────────────────────────────── */
add_action('template_redirect', function () {
    if (empty($_GET['jinn_cart']) || !function_exists('WC')) { // phpcs:ignore WordPress.Security.NonceVerification -- public, idempotent cart fill.
        return;
    }
    $raw   = sanitize_text_field(wp_unslash($_GET['jinn_cart'])); // phpcs:ignore WordPress.Security.NonceVerification
    $items = array_slice(explode(',', $raw), 0, 30);

    // Guests have no Woo session yet: start one so the cart survives the redirect.
    if (WC()->session && !WC()->session->has_session()) {
        WC()->session->set_customer_session_cookie(true);
    }
    WC()->cart->empty_cart();
    foreach ($items as $item) {
        $parts = explode(':', $item);
        $id    = absint($parts[0] ?? 0);
        $qty   = max(1, min(9, absint($parts[1] ?? 1)));
        $size  = isset($parts[2]) ? sanitize_text_field(rawurldecode($parts[2])) : '';
        $product = $id ? wc_get_product($id) : null;
        if (!$product || !$product->is_purchasable()) {
            continue;
        }
        $data = $size !== '' ? ['jinn_size' => substr($size, 0, 10)] : [];
        WC()->cart->add_to_cart($id, $qty, 0, [], $data);
    }
    // Hosting page caches must never store this per-visitor redirect.
    nocache_headers();
    wp_safe_redirect(wc_get_checkout_url());
    exit;
});

add_filter('woocommerce_get_item_data', function ($data, $cart_item) {
    if (!empty($cart_item['jinn_size'])) {
        $data[] = ['name' => 'Size', 'value' => esc_html($cart_item['jinn_size'])];
    }
    return $data;
}, 10, 2);

add_action('woocommerce_checkout_create_order_line_item', function ($item, $key, $values) {
    if (!empty($values['jinn_size'])) {
        $item->add_meta_data('Size', $values['jinn_size'], true);
    }
}, 10, 3);

/* Show prices as "Rs. 6,500" (familiar to Pakistani shoppers) instead of "₨". */
add_filter('woocommerce_currency_symbol', function ($symbol, $currency) {
    return $currency === 'PKR' ? 'Rs.' : $symbol;
}, 10, 2);

/* When an order qualifies for free delivery, don't also offer the paid rate. */
add_filter('woocommerce_package_rates', function ($rates) {
    $free = array_filter($rates, fn($r) => $r->get_method_id() === 'free_shipping');
    return $free ?: $rates;
}, 100);

/* Brand the WooCommerce cart / checkout / account pages */
add_action('wp_enqueue_scripts', function () {
    if (!function_exists('is_woocommerce') || !(is_cart() || is_checkout() || is_account_page())) {
        return;
    }
    if (get_stylesheet() === 'jinn') {
        return; // The JINN theme bundles fonts and its own checkout styling.
    }
    wp_enqueue_style('jinn-fonts', 'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Lato:wght@400;700&display=swap', [], null);
    wp_enqueue_style('jinn-checkout', JINN_URL . 'assets/checkout.css', [], JINN_VERSION);
});

/* "Back to store" link on the thank-you page */
add_action('woocommerce_thankyou', function () {
    // ?order=complete tells the React storefront to empty its bag.
    printf('<p class="jinn-back"><a class="button" href="%s">Back to JINN</a></p>', esc_url(add_query_arg('order', 'complete', jinn_frontend_url() . '/')));
}, 30);

/* ─────────────────────────────────────────────────────────────
 * Newsletter: POST /wp-json/jinn/v1/subscribe { email }
 * ───────────────────────────────────────────────────────────── */
add_action('rest_api_init', function () {
    register_rest_route('jinn/v1', '/subscribe', [
        'methods'             => 'POST',
        'permission_callback' => '__return_true',
        'args'                => ['email' => ['required' => true, 'type' => 'string', 'format' => 'email']],
        'callback'            => function (WP_REST_Request $req) {
            $email = sanitize_email($req->get_param('email'));
            if (!is_email($email)) {
                return new WP_Error('jinn_bad_email', 'Invalid email address.', ['status' => 400]);
            }
            $list = get_option('jinn_subscribers', []);
            if (!isset($list[$email])) {
                $list[$email] = current_time('mysql');
                update_option('jinn_subscribers', $list, false);
            }
            return ['ok' => true];
        },
    ]);
});

/* ─────────────────────────────────────────────────────────────
 * Contact form: POST /wp-json/jinn/v1/contact
 * { name, email, phone, order, topic, message, website }
 * Saved under Settings → JINN → Messages and emailed to the site admin.
 * ───────────────────────────────────────────────────────────── */
add_action('rest_api_init', function () {
    register_rest_route('jinn/v1', '/contact', [
        'methods'             => 'POST',
        'permission_callback' => '__return_true',
        'callback'            => function (WP_REST_Request $req) {
            // Spam trap: people never see the "website" field.
            if (trim((string) $req->get_param('website')) !== '') {
                return ['ok' => true];
            }
            $ip_key = 'jinn_contact_' . md5((string) ($_SERVER['REMOTE_ADDR'] ?? ''));
            $sent   = (int) get_transient($ip_key);
            if ($sent >= 5) {
                return new WP_Error('jinn_slow_down', 'Too many messages. Please try again in a few minutes.', ['status' => 429]);
            }

            $msg = [
                'date'    => current_time('mysql'),
                'name'    => mb_substr(sanitize_text_field((string) $req->get_param('name')), 0, 100),
                'email'   => sanitize_email((string) $req->get_param('email')),
                'phone'   => mb_substr(sanitize_text_field((string) $req->get_param('phone')), 0, 30),
                'order'   => mb_substr(sanitize_text_field((string) $req->get_param('order')), 0, 30),
                'topic'   => mb_substr(sanitize_text_field((string) $req->get_param('topic')), 0, 60),
                'message' => mb_substr(sanitize_textarea_field((string) $req->get_param('message')), 0, 3000),
            ];
            if (mb_strlen($msg['name']) < 2) {
                return new WP_Error('jinn_bad_name', 'Please enter your name.', ['status' => 400]);
            }
            if (!is_email($msg['email'])) {
                return new WP_Error('jinn_bad_email', 'Please enter a valid email address.', ['status' => 400]);
            }
            if (mb_strlen($msg['message']) < 10) {
                return new WP_Error('jinn_bad_message', 'Please tell us a little more.', ['status' => 400]);
            }

            $list   = get_option('jinn_messages', []);
            $list[] = $msg;
            update_option('jinn_messages', array_slice($list, -500), false);
            set_transient($ip_key, $sent + 1, 10 * MINUTE_IN_SECONDS);

            $body = "Name: {$msg['name']}\nEmail: {$msg['email']}\nPhone: {$msg['phone']}\nOrder: {$msg['order']}\nTopic: {$msg['topic']}\n\n{$msg['message']}\n";
            wp_mail(
                get_option('admin_email'),
                sprintf('[JINN] %s — %s', $msg['topic'] ?: 'Message', $msg['name']),
                $body,
                ['Reply-To: ' . str_replace(["\r", "\n", '<', '>'], '', $msg['name']) . ' <' . $msg['email'] . '>']
            );
            return ['ok' => true];
        },
    ]);
});

/* ─────────────────────────────────────────────────────────────
 * Admin: Settings → JINN
 * ───────────────────────────────────────────────────────────── */
add_action('admin_menu', function () {
    add_options_page('JINN Storefront', 'JINN', 'manage_options', 'jinn', 'jinn_admin_page');
});

add_action('admin_init', function () {
    register_setting('jinn', 'jinn_frontend_url', ['type' => 'string', 'sanitize_callback' => 'esc_url_raw']);
    register_setting('jinn', 'jinn_extra_origins', ['type' => 'string', 'sanitize_callback' => 'sanitize_text_field']);
});

add_action('admin_post_jinn_seed', function () {
    if (!current_user_can('manage_options')) {
        wp_die('Not allowed.');
    }
    check_admin_referer('jinn_seed');
    require_once JINN_DIR . 'includes/seed.php';
    $count = jinn_seed_products();
    wp_safe_redirect(add_query_arg(['page' => 'jinn', 'seeded' => $count], admin_url('options-general.php')));
    exit;
});

add_action('admin_post_jinn_setup', function () {
    if (!current_user_can('manage_options')) {
        wp_die('Not allowed.');
    }
    check_admin_referer('jinn_setup');
    set_time_limit(300);
    require_once JINN_DIR . 'includes/setup.php';
    $res = jinn_setup_store();
    if (is_wp_error($res)) {
        wp_die(esc_html($res->get_error_message()));
    }
    require_once JINN_DIR . 'includes/seed.php';
    $count = jinn_seed_products();
    wp_safe_redirect(add_query_arg(['page' => 'jinn', 'setup' => 1, 'seeded' => $count], admin_url('options-general.php')));
    exit;
});

function jinn_admin_page() {
    $subs = get_option('jinn_subscribers', []);
    $msgs = array_reverse(get_option('jinn_messages', []));
    ?>
    <div class="wrap">
        <h1>JINN Storefront</h1>
        <?php if (isset($_GET['setup'])) : // phpcs:ignore WordPress.Security.NonceVerification ?>
            <div class="notice notice-success"><p>Store set up: Rs. prices, cash on delivery, Pakistan delivery (Rs. 250, free over Rs. 10,000), checkout pages and the JINN theme.</p></div>
        <?php endif; ?>
        <?php if (isset($_GET['seeded'])) : // phpcs:ignore WordPress.Security.NonceVerification ?>
            <div class="notice notice-success"><p><?php echo esc_html(absint($_GET['seeded'])); ?> products created or updated.</p></div>
        <?php endif; ?>
        <?php if (!class_exists('WooCommerce')) : ?>
            <div class="notice notice-error"><p>WooCommerce must be installed and active.</p></div>
        <?php endif; ?>

        <form method="post" action="options.php">
            <?php settings_fields('jinn'); ?>
            <table class="form-table">
                <tr>
                    <th scope="row"><label for="jinn_frontend_url">React storefront URL</label></th>
                    <td><input name="jinn_frontend_url" id="jinn_frontend_url" class="regular-text" value="<?php echo esc_attr(jinn_frontend_url()); ?>">
                        <p class="description">Allowed for CORS and used for the “Back to JINN” link after checkout.</p></td>
                </tr>
                <tr>
                    <th scope="row"><label for="jinn_extra_origins">Extra allowed origins</label></th>
                    <td><input name="jinn_extra_origins" id="jinn_extra_origins" class="regular-text" value="<?php echo esc_attr(get_option('jinn_extra_origins', '')); ?>" placeholder="https://jinn.pk, https://www.jinn.pk">
                        <p class="description">Comma separated.</p></td>
                </tr>
            </table>
            <?php submit_button(); ?>
        </form>

        <hr>
        <h2>Set up store</h2>
        <p>For a new site: sets Pakistani rupees, cash on delivery, the Pakistan delivery zone (Rs. 250, free over Rs. 10,000), guest checkout, the cart and checkout pages and the JINN theme, then adds the JINN products. Save the storefront URL above first.</p>
        <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
            <input type="hidden" name="action" value="jinn_setup">
            <?php wp_nonce_field('jinn_setup'); ?>
            <?php submit_button('Set up store', 'primary'); ?>
        </form>

        <hr>
        <h2>Demo catalogue</h2>
        <p>Creates the 4 core pieces and 3 Black Edition pieces (with photos, sizes and JINN fields) so the storefront has data. Safe to run again — existing products are updated by SKU.</p>
        <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
            <input type="hidden" name="action" value="jinn_seed">
            <?php wp_nonce_field('jinn_seed'); ?>
            <?php submit_button('Seed JINN products', 'secondary'); ?>
        </form>

        <hr>
        <h2>Messages (<?php echo count($msgs); ?>)</h2>
        <p>From the storefront's Contact page, newest first. Each one is also emailed to <?php echo esc_html(get_option('admin_email')); ?>.</p>
        <?php if ($msgs) : ?>
            <table class="widefat striped">
                <thead><tr><th>Date</th><th>From</th><th>Topic / order</th><th>Message</th></tr></thead>
                <tbody>
                <?php foreach ($msgs as $m) : ?>
                    <tr>
                        <td><?php echo esc_html($m['date']); ?></td>
                        <td><strong><?php echo esc_html($m['name']); ?></strong><br>
                            <a href="mailto:<?php echo esc_attr($m['email']); ?>"><?php echo esc_html($m['email']); ?></a>
                            <?php if ($m['phone']) : ?><br><?php echo esc_html($m['phone']); ?><?php endif; ?></td>
                        <td><?php echo esc_html($m['topic']); ?><?php if ($m['order']) : ?><br>Order <?php echo esc_html($m['order']); ?><?php endif; ?></td>
                        <td><?php echo nl2br(esc_html($m['message'])); ?></td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        <?php else : ?>
            <p>No messages yet.</p>
        <?php endif; ?>

        <hr>
        <h2>Newsletter (<?php echo count($subs); ?>)</h2>
        <?php if ($subs) : ?>
            <table class="widefat striped" style="max-width:640px">
                <thead><tr><th>Email</th><th>Joined</th></tr></thead>
                <tbody>
                <?php foreach (array_reverse($subs, true) as $email => $date) : ?>
                    <tr><td><?php echo esc_html($email); ?></td><td><?php echo esc_html($date); ?></td></tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        <?php else : ?>
            <p>No subscribers yet.</p>
        <?php endif; ?>
    </div>
    <?php
}
