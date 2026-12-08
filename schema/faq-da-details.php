<?php
/**
 * FAQPage generato dalle FAQ visibili.
 * Legge i <details><summary>Domanda</summary><p>Risposta</p></details>
 * dentro un contenitore (es. .ins-faq) e costruisce il JSON-LD.
 * Pagina e schema non possono divergere: la fonte è una sola.
 *
 * Uso: echo gls_faq_schema_from_html( get_the_content(), get_permalink() );
 */
function gls_faq_schema_from_html( string $html, string $url, string $container_class = 'ins-faq' ): string {
	if ( ! str_contains( $html, '<details' ) ) {
		return '';
	}
	$dom = new DOMDocument();
	libxml_use_internal_errors( true );
	$dom->loadHTML( '<?xml encoding="utf-8" ?>' . $html );
	libxml_clear_errors();
	$xp    = new DOMXPath( $dom );
	$nodes = $xp->query( "//*[contains(concat(' ', normalize-space(@class), ' '), ' $container_class ')]//details" );
	$items = array();
	foreach ( $nodes as $d ) {
		$q = $xp->query( './summary', $d )->item( 0 );
		if ( ! $q ) {
			continue;
		}
		$a = '';
		foreach ( $xp->query( './*[not(self::summary)]', $d ) as $p ) {
			$a .= ' ' . $p->textContent;
		}
		$q = trim( preg_replace( '/\s+/', ' ', $q->textContent ) );
		$a = trim( preg_replace( '/\s+/', ' ', $a ) );
		if ( $q && $a ) {
			$items[] = array(
				'@type'          => 'Question',
				'name'           => $q,
				'acceptedAnswer' => array( '@type' => 'Answer', 'text' => $a ),
			);
		}
	}
	if ( ! $items ) {
		return '';
	}
	$schema = array(
		'@context'   => 'https://schema.org',
		'@type'      => 'FAQPage',
		'@id'        => $url . '#faq',
		'mainEntity' => $items,
	);
	return '<script type="application/ld+json">' . wp_json_encode( $schema, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) . '</script>';
}
