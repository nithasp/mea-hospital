/** @type {import('tailwindcss').Config} */

// Theme values point at the CSS variables generated in
// src/styles/config/_tokens.scss and src/styles/material/_utils-mat.scss,
// so Tailwind utilities follow the Angular Material theme at runtime.

const shades = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

const scale = name => Object.fromEntries(shades.map(s => [s, `var(--${name}-${s})`]));

// primary / accent / warn come from the Material theme palettes
const themePalette = name => ({
	...scale(name),
	DEFAULT: `var(--${name}-default)`,
	default: `var(--${name}-default)`,
	lighter: `var(--${name}-lighter)`,
	darker: `var(--${name}-darker)`,
	contrast: `var(--${name}-contrast)`
});

// Extra palettes defined regardless of theme
const extraPalette = name => ({
	...scale(name),
	DEFAULT: `var(--${name}-default)`,
	default: `var(--${name}-default)`,
	contrast: `var(--${name}-contrast)`
});

const extraPalettes = ["green", "yellow", "orange", "light-blue", "amber", "pink", "cyan", "blue", "purple", "beige"];

const typography = {
	h: [1, 2, 3, 4, 5, 6, 7].map(n => `h${n}`),
	label: [1, 2, 3, 4].map(n => `label${n}`),
	body: [1, 2, 3, 4, 5].map(n => `body${n}`)
};

const fontSize = Object.fromEntries(
	[...typography.h, ...typography.label, ...typography.body].map(level => [
		level,
		[
			`var(--${level}-font-size)`,
			{
				lineHeight: `var(--${level}-line-height)`,
				fontWeight: `var(--${level}-font-weight)`
			}
		]
	])
);

const tokenScale = (token, keys) => Object.fromEntries(keys.map(k => [k, `var(--${token}-${k})`]));

module.exports = {
	content: ["./src/**/*.{html,ts}"],
	theme: {
		extend: {
			colors: {
				primary: { ...themePalette("primary"), highlight: "var(--highlight)" },
				accent: themePalette("accent"),
				warn: themePalette("warn"),
				...Object.fromEntries(extraPalettes.map(p => [p, extraPalette(p)])),
				background: "var(--background)",
				card: { DEFAULT: "var(--card)", light: "var(--card-light)" },
				hr: { DEFAULT: "var(--hr)", darker: "var(--hr-darker)" },
				highlight: "var(--highlight)",
				"orange-highlight": "var(--orange-highlight)",
				foreground: "var(--foreground)",
				muted: "var(--muted)"
			},
			fontFamily: {
				sans: ["var(--font-default)"]
			},
			fontSize,
			spacing: tokenScale("spacing", ["base", "xxs", "xs", "sm", "md", "lg", "xl", "xxl"]),
			borderRadius: tokenScale("radius", ["none", "base", "xxs", "xs", "sm", "md", "full"]),
			boxShadow: tokenScale("elevation", ["none", "base", "sm", "md", "lg", "xl"]),
			// Material's standard disabled opacity (matches foreground "disabled: rgba(0,0,0,0.38)")
			opacity: { disabled: "0.38" },
			transitionDuration: { 250: "250ms" }
		}
	},
	plugins: []
};
