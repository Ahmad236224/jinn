<!doctype html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#FAFAF8">
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<header class="jh">
    <div class="jh-in">
        <a class="jh-back" href="<?php echo esc_url(jinn_store_url('/shop')); ?>">&larr; <span>Continue shopping</span></a>
        <a class="jh-logo" href="<?php echo esc_url(jinn_store_url('/')); ?>" aria-label="JINN home"><?php jinn_logo(); ?></a>
        <span class="jh-note">
            <?php
            if (function_exists('is_checkout') && is_checkout()) {
                echo '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg> Secure checkout';
            } elseif (function_exists('is_account_page') && is_account_page()) {
                echo 'My account';
            }
            ?>
        </span>
    </div>
</header>
<main class="jm">
