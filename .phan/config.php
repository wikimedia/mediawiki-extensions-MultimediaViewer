<?php

$cfg = require __DIR__ . '/../vendor/mediawiki/mediawiki-phan-config/src/config.php';

$cfg['directory_list'] = array_merge(
	$cfg['directory_list'],
	[
		'../../extensions/BetaFeatures',
		'../../extensions/MobileFrontend',
	]
);
$cfg['exclude_analysis_directory_list'] = array_merge(
	$cfg['exclude_analysis_directory_list'],
	[
		'../../extensions/BetaFeatures',
		'../../extensions/MobileFrontend',
	]
);

// Analyse against IDLeDOM's spec-compliant DOM interfaces, as Parsoid does,
// rather than PHP's legacy \DOM* classes (which core's stubs alias to).
// This catches calls like Text::hasAttributes(), which work with \DOMText
// but are fatal with the \Dom\* classes Parsoid uses on PHP 8.4+.
$cfg['enable_class_alias_support'] = true;
$cfg['exclude_file_list'] = array_merge(
	$cfg['exclude_file_list'],
	[ "$IP/.phan/stubs/DomImpl.php" ],
	array_map( static fn ( $f ) => "$VP/vendor/wikimedia/parsoid/src/DOM/$f.php", [
		'Attr', 'CharacterData', 'Comment', 'DOMImplementation', 'Document',
		'DocumentFragment', 'DocumentType', 'Element', 'Node',
		'ProcessingInstruction', 'Text',
	] )
);

return $cfg;
