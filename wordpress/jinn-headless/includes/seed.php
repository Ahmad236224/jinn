<?php
/**
 * Demo catalogue — mirrors frontend/src/lib/catalog.ts so the React site looks
 * the same whether it runs on WordPress data or its built-in fallback.
 */
if (!defined('ABSPATH')) {
    exit;
}

function jinn_seed_data() {
    $sizes = ['S', 'M', 'L', 'XL', 'XXL'];
    return [
        // SAMPLE listing from the shoot photos: replace name, price and details with the real ones.
        ['sku' => 'JINN-005', 'name' => 'Wide-Leg Trouser', 'style' => 'STYLE 005', 'colour' => 'Obsidian', 'cats' => ['trousers', 'core'], 'price' => 8500,
         'tagline' => 'Made to move.',
         'desc' => 'Black wide-leg trousers with a white graphic printed down the leg. Wear them with the matching hoodie.',
         'details' => "Wide-leg fit
Printed leg graphic
Drawcord waist",
         'images' => ['trouser-obsidian-1.jpg', 'trouser-obsidian-2.jpg'], 'sizes' => $sizes],
        // SAMPLE listing from the shoot photos: replace name, price and details with the real ones.
        ['sku' => 'JINN-006', 'name' => 'Wide-Leg Trouser', 'style' => 'STYLE 006', 'colour' => 'Grey', 'cats' => ['trousers', 'core'], 'price' => 8500,
         'tagline' => 'Made to move.',
         'desc' => 'Grey wide-leg trousers with a script graphic printed down the leg.',
         'details' => "Wide-leg fit
Printed leg graphic
Drawcord waist",
         'images' => ['trouser-grey-1.jpg', 'trouser-grey-2.jpg'], 'sizes' => $sizes],
        // SAMPLE listing from the shoot photos: replace name, price and details with the real ones.
        ['sku' => 'JINN-007', 'name' => 'Wide-Leg Trouser', 'style' => 'STYLE 007', 'colour' => 'Pink', 'cats' => ['trousers', 'core'], 'price' => 8500,
         'tagline' => 'Made to move.',
         'desc' => 'Pink wide-leg trousers with a white graphic printed down the leg.',
         'details' => "Wide-leg fit
Printed leg graphic
Drawcord waist",
         'images' => ['trouser-pink-1.jpg', 'trouser-pink-2.jpg'], 'sizes' => $sizes],
        // SAMPLE listing from the shoot photos: replace name, price and details with the real ones.
        ['sku' => 'JINN-008', 'name' => 'Wide-Leg Trouser', 'style' => 'STYLE 008', 'colour' => 'Mint', 'cats' => ['trousers', 'core'], 'price' => 8500,
         'tagline' => 'Made to move.',
         'desc' => 'Mint wide-leg trousers with a printed graphic down the leg and a drawcord waist.',
         'details' => "Wide-leg fit
Printed leg graphic
Drawcord waist",
         'images' => ['trouser-mint-1.jpg', 'trouser-mint-2.jpg'], 'sizes' => $sizes],
        ['sku' => 'JINN-003', 'name' => 'Signature Hoodie', 'style' => 'STYLE 003', 'colour' => 'Obsidian', 'cats' => ['hoodies', 'core'], 'price' => 12500,
         'tagline' => 'Designed for presence.',
         'desc' => 'Brushed-back heavyweight fleece with a structured hood and silver-tipped drawcords. Small chest wordmark, 80 mm.',
         'details' => "420 GSM brushed fleece\nDouble-layer hood\nMetal-tipped drawcords\nKangaroo pocket, ribbed cuffs",
         'images' => ['hoodie-signature-lifestyle.jpg', 'edge-tab-detail.jpg'], 'sizes' => $sizes],
        ['sku' => 'JINN-004', 'name' => 'Back Print Hoodie', 'style' => 'STYLE 004', 'colour' => 'Obsidian', 'cats' => ['hoodies', 'core'], 'price' => 13500,
         'tagline' => 'The detail matters.',
         'desc' => 'Our heaviest fleece, finished with a full back wordmark placed below the hood. Quiet from the front, unmistakable from behind.',
         'details' => "420 GSM brushed fleece\nBack print, 280 mm\nRelaxed fit\nTonal stitching throughout",
         'images' => ['hoodie-back-print.jpg', 'hang-tag-black.jpg'], 'sizes' => $sizes],
        ['sku' => 'JINN-BE-001', 'name' => 'Black Edition Hoodie', 'style' => 'BE / 001', 'colour' => 'Obsidian / Silver', 'cats' => ['hoodies', 'black-edition'], 'price' => 18500, 'run' => 150,
         'tagline' => 'Every detail has purpose.',
         'desc' => 'The capsule piece. Deep matte fleece, tonal stitching and a silver-foil back mark. Numbered and presented in the rigid Black Edition box.',
         'details' => "480 GSM loopback fleece\nSilver-foil back mark\nNumbered edition card\nRigid gift box with silver seal",
         'images' => ['hoodie-back-print.jpg', 'box-black.jpg'], 'sizes' => $sizes],
        ['sku' => 'JINN-BE-003', 'name' => 'Presentation Set', 'style' => 'BE / 003', 'colour' => 'Obsidian / White', 'cats' => ['sets', 'black-edition'], 'price' => 24000, 'run' => 100,
         'tagline' => 'The art of presence.',
         'desc' => 'One Black Edition tee and one Essential Tee in white, tissue-wrapped in the rigid presentation box with hang tag and edition card.',
         'details' => "Two tees, sizes chosen together\nRigid matte box, silver seal\nEdition shopping bag\nNumbered edition card",
         'images' => ['box-presentation.jpg', 'bag-black.jpg'], 'sizes' => $sizes],
    ];
}

/** Import a bundled photo into the media library once; returns attachment ID. */
function jinn_seed_image($file) {
    $existing = get_posts(['post_type' => 'attachment', 'meta_key' => '_jinn_seed_file', 'meta_value' => $file, 'numberposts' => 1, 'fields' => 'ids']);
    if ($existing) {
        return (int) $existing[0];
    }
    $src = JINN_DIR . 'assets/images/' . $file;
    if (!file_exists($src)) {
        return 0;
    }
    $upload = wp_upload_bits($file, null, file_get_contents($src)); // phpcs:ignore WordPress.WP.AlternativeFunctions
    if (!empty($upload['error'])) {
        return 0;
    }
    require_once ABSPATH . 'wp-admin/includes/image.php';
    $id = wp_insert_attachment([
        'post_mime_type' => 'image/jpeg',
        'post_title'     => preg_replace('/\.[^.]+$/', '', $file),
        'post_status'    => 'inherit',
    ], $upload['file']);
    wp_update_attachment_metadata($id, wp_generate_attachment_metadata($id, $upload['file']));
    update_post_meta($id, '_jinn_seed_file', $file);
    update_post_meta($id, '_wp_attachment_image_alt', 'JINN — ' . str_replace('-', ' ', preg_replace('/\.[^.]+$/', '', $file)));
    return (int) $id;
}

function jinn_seed_products() {
    if (!class_exists('WC_Product_Simple')) {
        return 0;
    }
    $cat_ids = jinn_ensure_categories();
    $n = 0;
    foreach (jinn_seed_data() as $i => $row) {
        $id      = wc_get_product_id_by_sku($row['sku']);
        $product = $id ? wc_get_product($id) : new WC_Product_Simple();
        $product->set_name($row['name']);
        $product->set_slug(sanitize_title($row['name'] . ' ' . $row['colour'] . ($row['run'] ?? false ? ' ' . $row['style'] : '')));
        $product->set_sku($row['sku']);
        $product->set_status('publish');
        $product->set_regular_price((string) $row['price']);
        $product->set_short_description($row['desc']);
        $product->set_description($row['desc']);
        $product->set_menu_order($i);
        $product->set_category_ids(array_values(array_filter(array_map(fn($c) => $cat_ids[$c] ?? 0, $row['cats']))));

        $size = new WC_Product_Attribute();
        $size->set_name('Size');
        $size->set_options($row['sizes']);
        $size->set_visible(true);
        $size->set_variation(false);
        $product->set_attributes([$size]);

        $imgs = array_values(array_filter(array_map('jinn_seed_image', $row['images'])));
        if ($imgs) {
            $product->set_image_id($imgs[0]);
            $product->set_gallery_image_ids(array_slice($imgs, 1));
        }

        $product->update_meta_data('_jinn_style', $row['style']);
        $product->update_meta_data('_jinn_colour', $row['colour']);
        $product->update_meta_data('_jinn_tagline', $row['tagline']);
        $product->update_meta_data('_jinn_details', $row['details']);
        $product->update_meta_data('_jinn_run', $row['run'] ?? '');
        $product->save();
        $n++;
    }
    return $n;
}
