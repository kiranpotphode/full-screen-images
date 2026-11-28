/**
 * ESLint: the `@wordpress/scripts` defaults, plus security rules for the plugin's own JavaScript.
 */
const defaultConfig = require( '@wordpress/scripts/config/eslint.config.cjs' );

/**
 * Security: attributes of images in post content reach this code and are untrusted, so no HTML
 * sinks, no code built from strings, and styles only through `element.style` (CSSOM, which a strict
 * Content Security Policy allows).
 */
const NO_HTML =
	'Post content is untrusted: build DOM nodes and set textContent instead of parsing HTML.';
const SECURITY_RULES = {
	'no-restricted-properties': [
		'error',
		{ property: 'innerHTML', message: NO_HTML },
		{ property: 'outerHTML', message: NO_HTML },
		{ property: 'insertAdjacentHTML', message: NO_HTML },
		{ property: 'createContextualFragment', message: NO_HTML },
		{ object: 'document', property: 'write', message: NO_HTML },
		{ object: 'document', property: 'writeln', message: NO_HTML },
	],
	'no-restricted-syntax': [
		'error',
		{
			selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
			message: NO_HTML,
		},
		{
			selector:
				"CallExpression[callee.property.name='setAttribute'][arguments.0.value=/^(style$|on)/i]",
			message:
				'Set styles through element.style and listeners with addEventListener.',
		},
	],
	'no-implied-eval': 'error',
	'no-new-func': 'error',
	'react/no-danger': 'error',
};

module.exports = [
	// Vendored Intense Image Viewer (MIT): reviewed by hand, not linted.
	{ ignores: [ 'js/intense.js', 'js/intense.min.js' ] },
	...defaultConfig,
	{
		files: [ 'js/**/*.js' ],
		languageOptions: {
			globals: { Intense: 'readonly', jQuery: 'readonly' },
		},
		rules: SECURITY_RULES,
	},
];
