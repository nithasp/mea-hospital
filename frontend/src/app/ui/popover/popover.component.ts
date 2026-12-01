import { Subject } from "rxjs";

import { AnimationEvent } from "@angular/animations";
import { Direction } from "@angular/cdk/bidi";
import { coerceBooleanProperty } from "@angular/cdk/coercion";
import { ESCAPE, hasModifierKey } from "@angular/cdk/keycodes";
import {
	ChangeDetectionStrategy,
	Component,
	ContentChild,
	ElementRef,
	EventEmitter,
	Inject,
	InjectionToken,
	Input,
	NgZone,
	OnChanges,
	OnDestroy,
	OnInit,
	Output,
	SimpleChanges,
	TemplateRef,
	ViewChild,
	ViewEncapsulation
} from "@angular/core";

import { transformPopover } from "./animation/popover.animation";
import { POPOVER_CONTENT, PopoverContentDirective } from "./directive/popover-content.directive";
import { throwPopoverInvalidPositionEnd, throwPopoverInvalidPositionStart } from "./functions/popover-errors.functions";
import {
	PopoverCloseReason,
	PopoverDefaultOptions,
	PopoverPanel,
	PopoverPosition,
	PopoverTriggerEvent
} from "./models/popover.interfaces";

/** Injection token to be used to override the default options for `app-popover`. */
export const POPOVER_DEFAULT_OPTIONS = new InjectionToken<PopoverDefaultOptions>("popover-default-options", {
	providedIn: "root",
	factory: POPOVER_DEFAULT_OPTIONS_FACTORY
});

/** @docs-private */
export function POPOVER_DEFAULT_OPTIONS_FACTORY(): PopoverDefaultOptions {
	return {
		backdropClass: "cdk-overlay-transparent-backdrop",
		arrowOffsetX: 16
	};
}

let popoverPanelUid = 0;

@Component({
	selector: "app-popover",
	templateUrl: "./popover.component.html",
	styleUrls: ["./popover.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
	animations: [transformPopover],
	exportAs: "popover"
})
export class PopoverComponent implements PopoverPanel, OnInit, OnChanges, OnDestroy {
	/** Current state of the panel animation. */
	_panelAnimationState: "void" | "enter" = "void";
	/** Emits whenever an animation on the popover completes. */
	readonly _animationDone = new Subject<AnimationEvent>();
	/** Whether the popover is animating. */
	_isAnimating = false;
	/** Closing disabled on popover */
	closeDisabled = false;
	/** Config object to be passed into the popover's arrow ngStyle */
	arrowStyles?: Record<string, unknown>;
	/** Layout direction of the popover. */
	direction?: Direction;
	/** Class or list of classes to be added to the overlay panel. */
	overlayPanelClass: string | string[] = this._defaultOptions.overlayPanelClass || "";
	/** Class to be added to the backdrop element. */
	@Input() backdropClass = this._defaultOptions.backdropClass;
	/**To display popover on empty content or not*/
	@Input() isPopoverVisible = true;
	/** aria-label for the popover panel. */
	@Input() ariaLabel?: string;
	/** aria-labelledby for the popover panel. */
	@Input() ariaLabelledby?: string;
	/** aria-describedby for the popover panel. */
	@Input() ariaDescribedby?: string;

	@Input() isCustomHTML = false;
	@Input() fixedWidth: number = 0;
	@Input() fixedHeight: number = 0;
  @Input() customClass: string = "";

	/** Event emitted when the popover is closed. */
	@Output() closed = new EventEmitter<PopoverCloseReason>();
	/** @docs-private */
	@ViewChild(TemplateRef) templateRef!: TemplateRef<any>;
	/**
	 * Popover content that will be rendered lazily.
	 * @docs-private
	 */
	@ContentChild(POPOVER_CONTENT) lazyContent?: PopoverContentDirective;
	readonly panelId = `custom-popover-panel-${popoverPanelUid++}`;
	private _panelOffsetX = this._defaultOptions.xOffset ?? 0;
	private _panelOffsetY = this._defaultOptions.yOffset ?? 0;
	private _previousElevation?: string;
	private _elevationPrefix = "mat-elevation-z";

	constructor(
		private _elementRef: ElementRef,
		private _ngZone: NgZone,
		@Inject(POPOVER_DEFAULT_OPTIONS)
		private _defaultOptions: PopoverDefaultOptions
	) {}

	private _triggerEvent = this._defaultOptions.triggerEvent ?? "hover";

	/** Popover's trigger event. */
	@Input()
	get triggerEvent(): PopoverTriggerEvent {
		return this._triggerEvent;
	}

	set triggerEvent(value: PopoverTriggerEvent) {
		this._triggerEvent = value;
	}

	private _enterDelay = this._defaultOptions.enterDelay ?? 100;

	/** Popover's enter delay. */
	@Input()
	get enterDelay(): number {
		return this._enterDelay;
	}

	set enterDelay(value: number) {
		this._enterDelay = value;
	}

	private _leaveDelay = this._defaultOptions.leaveDelay ?? 100;

	/** Popover's leave delay. */
	@Input()
	get leaveDelay(): number {
		return this._leaveDelay;
	}

	set leaveDelay(value: number) {
		this._leaveDelay = value;
	}

	private _position = this._defaultOptions.position ?? ["below", "after"];

	/** Popover's position. */
	@Input()
	get position() {
		return this._position;
	}

	set position(value: PopoverPosition) {
		if (!["before", "after", "above", "below"].includes(value[0])) {
			throwPopoverInvalidPositionStart();
		}
		if (!["before", "after", "above", "below", "center"].includes(value[1])) {
			throwPopoverInvalidPositionEnd();
		}
		this._position = value;
		this.setPositionClasses();
	}

	private _arrowWidth = this._defaultOptions.arrowWidth ?? 16;

	/** Popover-arrow's width. */
	@Input()
	get arrowWidth(): number {
		return this._arrowWidth;
	}

	set arrowWidth(value: number) {
		this._arrowWidth = value;
	}

	private _arrowHeight = this._defaultOptions.arrowHeight ?? 16;

	/** Popover-arrow's height. */
	@Input()
	get arrowHeight(): number {
		return this._arrowHeight;
	}

	set arrowHeight(value: number) {
		this._arrowHeight = value;
	}

	private _arrowOffsetX = this._defaultOptions.arrowOffsetX ?? 20;

	/** Popover-arrow's X offset. */
	@Input()
	get arrowOffsetX(): number {
		return this._arrowOffsetX;
	}

	set arrowOffsetX(value: number) {
		this._arrowOffsetX = value;
	}

	private _arrowOffsetY = this._defaultOptions.arrowOffsetY ?? 20;

	/** Popover-arrow's Y offset. */
	@Input()
	get arrowOffsetY(): number {
		return this._arrowOffsetY;
	}

	set arrowOffsetY(value: number) {
		this._arrowOffsetY = value;
	}

	private _closeOnPanelClick = this._defaultOptions.closeOnPanelClick ?? false;

	/** Whether popover can be closed when click the popover-panel. */
	@Input()
	get closeOnPanelClick(): boolean {
		return this._closeOnPanelClick;
	}

	set closeOnPanelClick(value: boolean) {
		this._closeOnPanelClick = coerceBooleanProperty(value);
	}

	private _closeOnBackdropClick = this._defaultOptions.closeOnBackdropClick ?? true;

	/** Whether popover can be closed when click the backdrop. */
	@Input()
	get closeOnBackdropClick(): boolean {
		return this._closeOnBackdropClick;
	}

	set closeOnBackdropClick(value: boolean) {
		this._closeOnBackdropClick = coerceBooleanProperty(value);
	}

	private _focusTrapEnabled = this._defaultOptions.focusTrapEnabled ?? false;

	/** Whether enable focus trap using `cdkTrapFocus`. */
	@Input()
	get focusTrapEnabled(): boolean {
		return this._focusTrapEnabled;
	}

	set focusTrapEnabled(value: boolean) {
		this._focusTrapEnabled = coerceBooleanProperty(value);
	}

	private _focusTrapAutoCaptureEnabled = this._defaultOptions.focusTrapAutoCaptureEnabled ?? false;

	/** Whether enable focus trap auto capture using `cdkTrapFocusAutoCapture`. */
	@Input()
	get focusTrapAutoCaptureEnabled(): boolean {
		return this._focusTrapAutoCaptureEnabled;
	}

	set focusTrapAutoCaptureEnabled(value: boolean) {
		this._focusTrapAutoCaptureEnabled = coerceBooleanProperty(value);
	}

	private _hasBackdrop = this._defaultOptions.hasBackdrop;

	/** Whether the popover has a backdrop. It will always be false if the trigger event is hover. */
	@Input()
	get hasBackdrop(): boolean | undefined {
		return this._hasBackdrop;
	}

	set hasBackdrop(value: boolean | undefined) {
		this._hasBackdrop = coerceBooleanProperty(value);
	}

	private _elevation = this._defaultOptions.elevation ?? 8;

	/** Popover-panel's elevation (0~24). */
	@Input()
	get elevation(): number {
		return Math.max(0, Math.min(Math.round(this._elevation), 24));
	}

	set elevation(value: number) {
		this._elevation = value;
	}

	/** Config object to be passed into the popover's ngClass. */
	_classList: { [key: string]: boolean } = {};

	/**
	 * This method takes classes set on the host md-popover element and applies them on the
	 * popover template that displays in the overlay container. Otherwise, it's difficult
	 * to style the containing popover from outside the component.
	 * @deprecated Use `panelClass` instead.
	 * @breaking-change 8.0.0
	 */
	@Input()
	get classList(): string {
		return this.panelClass;
	}

	set classList(classes: string) {
		this.panelClass = classes;
	}

	/** Popover-panel's X offset. */
	@Input()
	get xOffset(): number {
		return this._panelOffsetX;
	}

	set xOffset(value: number) {
		this._panelOffsetX = value;
	}

	/** Popover-panel's Y offset. */
	@Input()
	get yOffset(): number {
		return this._panelOffsetY;
	}

	set yOffset(value: number) {
		this._panelOffsetY = value;
	}

	/**
	 * This method takes classes set on the host md-popover element and applies them on the
	 * popover template that displays in the overlay container. Otherwise, it's difficult
	 * to style the containing popover from outside the component.
	 * @param classes list of class names
	 */
	@Input()
	set panelClass(classes: string) {
		if (classes && classes.length) {
			this._classList = classes.split(" ").reduce((obj: any, className: string) => {
				obj[className] = true;
				return obj;
			}, {});

			this._elementRef.nativeElement.className = "";
			this.setPositionClasses();
		}
	}

	ngOnInit() {
		this.setPositionClasses();
	}

	ngOnChanges(changes: SimpleChanges): void {
		const isVisibleChanged = changes["isPopoverVisible"];
		if (isVisibleChanged && isVisibleChanged.currentValue === false) {
			this.closed.emit();
		}
	}

	ngOnDestroy() {
		this.closed.complete();
	}

	/** Handle a keyboard event from the popover, delegating to the appropriate action. */
	_handleKeydown(event: KeyboardEvent) {
		const keyCode = event.keyCode;

		switch (keyCode) {
			case ESCAPE:
				if (!hasModifierKey(event)) {
					event.preventDefault();
					this.closed.emit("keydown");
				}
				break;
		}
	}

	/** Close popover on click if `closeOnPanelClick` is true. */
	_handleClick() {
		if (this.closeOnPanelClick) {
			this.closed.emit("click");
		}
	}

	/** Disables close of popover when leaving trigger element and mouse over the popover. */
	_handleMouseOver() {
		if (this.triggerEvent === "hover") {
			this.closeDisabled = true;
		}
	}

	/** Enables close of popover when mouse leaving popover element. */
	_handleMouseLeave() {
		if (this.triggerEvent === "hover") {
			setTimeout(() => {
				this.closeDisabled = false;
				this.closed.emit();
			}, this.leaveDelay);
		}
	}

	/** Sets the current styles for the popover to allow for dynamically changing settings. */
	setCurrentStyles(pos = this.position) {
		const left =
			pos[1] === "after"
				? `${this.arrowOffsetX - this.arrowWidth / 2}px`
				: pos[1] === "center"
				? `calc(50% - ${this.arrowWidth / 2}px)`
				: "";
		const right = pos[1] === "before" ? `${this.arrowOffsetX - this.arrowWidth / 2}px` : "";

		const bottom =
			pos[1] === "above"
				? `${this.arrowOffsetY - this.arrowHeight / 2}px`
				: pos[1] === "center"
				? `calc(50% - ${this.arrowHeight / 2}px)`
				: "";
		const top = pos[1] === "below" ? `${this.arrowOffsetY - this.arrowHeight / 2}px` : "";

		this.arrowStyles =
			pos[0] === "above" || pos[0] === "below"
				? {
						left: this.direction === "ltr" ? left : right,
						right: this.direction === "ltr" ? right : left
				  }
				: { top, bottom };
	}

	/**
	 * It's necessary to set position-based classes to ensure the popover panel animation
	 * folds out from the correct direction.
	 */
	setPositionClasses(pos = this.position): void {
		this._classList["custom-popover-before-above"] = pos[0] === "before" && pos[1] === "above";
		this._classList["custom-popover-before-center"] = pos[0] === "before" && pos[1] === "center";
		this._classList["custom-popover-before-below"] = pos[0] === "before" && pos[1] === "below";
		this._classList["custom-popover-after-above"] = pos[0] === "after" && pos[1] === "above";
		this._classList["custom-popover-after-center"] = pos[0] === "after" && pos[1] === "center";
		this._classList["custom-popover-after-below"] = pos[0] === "after" && pos[1] === "below";
		this._classList["custom-popover-above-before"] = pos[0] === "above" && pos[1] === "before";
		this._classList["custom-popover-above-center"] = pos[0] === "above" && pos[1] === "center";
		this._classList["custom-popover-above-after"] = pos[0] === "above" && pos[1] === "after";
		this._classList["custom-popover-below-before"] = pos[0] === "below" && pos[1] === "before";
		this._classList["custom-popover-below-center"] = pos[0] === "below" && pos[1] === "center";
		this._classList["custom-popover-below-after"] = pos[0] === "below" && pos[1] === "after";
	}

	/** Sets the popover-panel's elevation. */
	setElevation(): void {
		const newElevation = `${this._elevationPrefix}${this.elevation}`;

		if (this._previousElevation) {
			this._classList[this._previousElevation] = false;
		}

		this._classList[newElevation] = true;
		this._previousElevation = newElevation;
	}

	/** Starts the enter animation. */
	_startAnimation() {
		// @breaking-change 8.0.0 Combine with _resetAnimation.
		this._panelAnimationState = "enter";
	}

	/** Resets the panel animation to its initial state. */
	_resetAnimation() {
		// @breaking-change 8.0.0 Combine with _startAnimation.
		this._panelAnimationState = "void";
	}

	/** Callback that is invoked when the panel animation completes. */
	_onAnimationDone(event: AnimationEvent) {
		this._animationDone.next(event);
		this._isAnimating = false;
	}

	_onAnimationStart(event: AnimationEvent) {
		this._isAnimating = true;
	}
}
