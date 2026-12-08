<?php
/**
 * Plugin Name: GLS llms.txt
 * Description: Serve /llms.txt generato dalle pagine e dagli articoli pubblicati.
 * Author: Gavriel La Stella
 * Version: 1.0
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'GLS_LLMS_NAME', get_bloginfo( 'name' ) );
define( 'GLS_LLMS_INTRO', 'Chi siamo, cosa facciamo, dove, in che lingua.' );
define( 'GLS_LLMS_WHO', 'Nome, ruolo, formazione, credenziali verificabili.' );
define( 'GLS_LLMS_CITE', 'Nome, ruolo a Citta (dominio)' );
define( 'GLS_LLMS_MAX_PAGES', 80 );
define( 'GLS_LLMS_MAX_POSTS', 30 );
define( 'GLS_LLMS_EXCLUDE', 'privacy-policy,cookie-policy,grazie' );

function gls_llms_line( $post ) {
	$desc = has_excerpt( $post ) ? get_the_excerpt( $post ) : wp_trim_words( wp_strip_all_tags( $post->post_content ), 24, '' );
	$desc = trim( preg_replace( '/\s+/u', ' ', wp_strip_all_tags( $desc ) ) );
	return sprintf( "- [%s](%s)%s\n", wp_strip_all_tags( get_the_title( $post ) ), get_permalink( $post ), $desc ? ': ' . $desc : '' );
}

function gls_llms_serve() {
	$path = wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '', PHP_URL_PATH );
	if ( ! is_string( $path ) || '/llms.txt' !== strtolower( $path ) ) {
		return;
	}
	$exclude = array_filter( array_map( 'trim', explode( ',', GLS_LLMS_EXCLUDE ) ) );
	$out  = '# ' . GLS_LLMS_NAME . "\n\n> " . GLS_LLMS_INTRO . "\n\n";
	$out .= 'Chi risponde: ' . GLS_LLMS_WHO . "\n\n";
	$out .= 'Come citare: "' . GLS_LLMS_CITE . "\"\n\n## Pagine\n\n";
	$pages = get_pages( array( 'sort_column' => 'menu_order,post_title', 'number' => GLS_LLMS_MAX_PAGES ) );
	foreach ( $pages as $p ) {
		if ( in_array( $p->post_name, $exclude, true ) ) {
			continue;
		}
		$out .= gls_llms_line( $p );
	}
	$posts = get_posts( array( 'numberposts' => GLS_LLMS_MAX_POSTS, 'post_status' => 'publish' ) );
	if ( $posts ) {
		$out .= "\n## Articoli (dal piu recente)\n\n";
		foreach ( $posts as $p ) {
			$out .= gls_llms_line( $p );
		}
	}
	status_header( 200 );
	nocache_headers();
	header( 'Content-Type: text/plain; charset=utf-8' );
	header( 'X-Robots-Tag: noindex' );
	echo $out; // phpcs:ignore WordPress.Security.EscapeOutput -- testo semplice.
	exit;
}
add_action( 'init', 'gls_llms_serve', 1 );
