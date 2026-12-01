import { animate, group, keyframes, state, style, transition, trigger } from "@angular/animations";

export const SlideInOutAnimation = [
	trigger("slideInOut", [
		state(
			"in",
			style({
				"max-height": "500px",
				opacity: "1",
				visibility: "visible"
			})
		),
		state(
			"out",
			style({
				"max-height": "0px",
				opacity: "0",
				visibility: "hidden"
			})
		),
		transition("in => out", [
			group([
				animate(
					"400ms ease-in-out",
					style({
						opacity: "0"
					})
				),
				animate(
					"600ms ease-in-out",
					style({
						"max-height": "0px"
					})
				),
				animate(
					"700ms ease-in-out",
					style({
						visibility: "hidden"
					})
				)
			])
		]),
		transition("out => in", [
			group([
				animate(
					"1ms ease-in-out",
					style({
						visibility: "visible"
					})
				),
				animate(
					"600ms ease-in-out",
					style({
						"max-height": "500px"
					})
				),
				animate(
					"800ms ease-in-out",
					style({
						opacity: "1"
					})
				)
			])
		])
	])
];

export const toastrAnimation = trigger("flyInOut", [
	state(
		"inactive",
		style({
			opacity: 0
		})
	),
	transition(
		"inactive => active",
		animate(
			"400ms ease-out",
			keyframes([
				style({
					transform: "translate3d(100%, 0, 0) skewX(-30deg)",
					opacity: 0
				}),
				style({
					transform: "skewX(20deg)",
					opacity: 1
				}),
				style({
					transform: "skewX(-5deg)",
					opacity: 1
				}),
				style({
					transform: "none",
					opacity: 1
				})
			])
		)
	),
	transition(
		"active => removed",
		animate(
			"400ms ease-out",
			keyframes([
				style({
					opacity: 1
				}),
				style({
					transform: "translate3d(100%, 0, 0) skewX(30deg)",
					opacity: 0
				})
			])
		)
	)
]);
