import { merge, of as observableOf, Subscription } from "rxjs";
import { filter, take, takeUntil } from "rxjs/operators";

import { FocusMonitor, FocusOrigin, isFakeMousedownFromScreenReader } from "@angular/cdk/a11y";
import { Direction, Directionality } from "@angular/cdk/bidi";
import { ENTER, SPACE } from "@angular/cdk/keycodes";
import {
	ConnectedPosition,
	FlexibleConnectedPositionStrategy,
	HorizontalConnectionPos,
	Overlay,
	OverlayConfig,
	OverlayRef,
	ScrollStrategy,
	VerticalConnectionPos
} from "@angular/cdk/overlay";
import { TemplatePortal } from "@angular/cdk/portal";
import {
	AfterContentInit,
	ChangeDetectorRef,
	Directive,
	ElementRef,
	EventEmitter,
	Inject,
	InjectionToken,
	Input,
	OnDestroy,
	Optional,
	Output,
	ViewContainerRef
} from "@angular/core";

import { throwPopoverMissingError } from "./functions/popover-errors.functions";
import {
	PopoverCloseReason,
	PopoverPanel,
	PopoverPosition,
	PopoverPositionStart,
	PopoverTriggerEvent
} from "./models/popover.interfaces";
import { PopoverComponent } from "./popover.component";
import { PopoverTargetDirective } from "./popover-target";

/** Injection token that determines the scroll handling while the popover is open. */
export const POPOVER_SCROLL_STRATEGY = new InjectionToken<() => ScrollStrategy>("popover-scroll-strategy");

/** @docs-private */
export function POPOVER_SCROLL_STRATEGY_FACTORY(overlay: Overlay): () => ScrollStrategy {
	return () => overlay.scrollStrategies.reposition();
}

/** @docs-private */
export const POPOVER_SCROLL_STRATEGY_FACTORY_PROVIDER = {
	provide: POPOVER_SCROLL_STRATEGY,
	deps: [Overlay],
	useFactory: POPOVER_SCROLL_STRATEGY_FACTORY
};

/**
 * This directive is intended to be used in conjunction with an `app-popover` tag. It is
 * responsible for toggling the display of the provided popover instance.
 */
@Directive({
	selector: "[popover-trigger-for], [popoverTriggerFor]",
	exportAs: "popoverTrigger",
	host: {
		"aria-haspopup": "true",
		"[attr.aria-expanded]": "popoverOpen || null",
		"[attr.aria-controls]": "popoverOpen ? popover.panelId : null",
		"(click)": "_handleClick($event)",
		"(mouseenter)": "_handleMouseEnter($event)",
		"(mouseleave)": "_handleMouseLeave($event)",
		"(mousedown)": "_handleMousedown($event)",
		"(keydown)": "_handleKeydown($event)"
	}
})
export class PopoverTriggerDirective implements AfterContentInit, OnDestroy {
	// the first item of the list when the popover is opened via the keyboard
	_openedBy: Exclude<FocusOrigin, "program" | null> | undefined = undefined;
	/** Disable popover based on condition */
	@Input() popoverTriggerDisabled: boolean = false;
	/** Data to be passed along to any lazily-rendered content. */
	@Input() popoverTriggerData: any;
	/** References the popover target instance that the trigger is associated with. */
	@Input() popoverTargetAt?: PopoverTargetDirective;
	/** Popover trigger event */
	@Input() popoverTriggerOn?: PopoverTriggerEvent;
	/** Event emitted when the associated popover is opened. */
	@Output() popoverOpened = new EventEmitter<void>();
	/** Event emitted when the associated popover is closed. */
	@Output() popoverClosed = new EventEmitter<void>();
	private _portal?: TemplatePortal;
	private _overlayRef: OverlayRef | null = null;
	private _halt = false;

	// Tracking input type is necessary so it's possible to only auto-focus
	private _positionSubscription = Subscription.EMPTY;
	private _popoverCloseSubscription = Subscription.EMPTY;
	private _closingActionsSubscription = Subscription.EMPTY;
	private _scrollStrategy!: () => ScrollStrategy;
	private _mouseoverTimer: any;

	constructor(
		private _overlay: Overlay,
		private _elementRef: ElementRef<HTMLElement>,
		private _viewContainerRef: ViewContainerRef,
		@Inject(POPOVER_SCROLL_STRATEGY) scrollStrategy: any,
		@Optional() private _dir: Directionality,
		private _changeDetectorRef: ChangeDetectorRef,
		private _focusMonitor?: FocusMonitor
	) {
		this._scrollStrategy = scrollStrategy;
	}

	private _popoverOpen = false;

	/** Whether the popover is open. */
	get popoverOpen(): boolean {
		return this._popoverOpen;
	}

	private _popover!: PopoverPanel;

	/** References the popover instance that the trigger is associated with. */
	@Input("popoverTriggerFor")
	get popover() {
		return this._popover;
	}

	set popover(popover: PopoverPanel) {
		if (popover === this._popover) {
			return;
		}

		this._popover = popover;
		this._popoverCloseSubscription.unsubscribe();

		if (popover) {
			this._popoverCloseSubscription = popover.closed.subscribe((reason: PopoverCloseReason) => {
				this._destroyPopover();
			});
		}
	}

	/** The text direction of the containing app. */
	get dir(): Direction {
		return this._dir && this._dir.value === "rtl" ? "rtl" : "ltr";
	}

	ngAfterContentInit() {
		this._checkPopover();
		this._setCurrentConfig();
	}

	ngOnDestroy() {
		if (this._overlayRef) {
			this._overlayRef.dispose();
			this._overlayRef = null;
		}

		this._positionSubscription.unsubscribe();
		this._popoverCloseSubscription.unsubscribe();
		this._closingActionsSubscription.unsubscribe();
	}

	/** Handles mouse click on the trigger. */
	_handleClick(event: MouseEvent): void {
		if (this.popover.triggerEvent === "click") {
			this.togglePopover();
		}
	}

	/** Handles mouse enter on the trigger. */
	_handleMouseEnter(event: MouseEvent): void {
		this._halt = false;

		if (this.popover.triggerEvent === "hover") {
			this._mouseoverTimer = setTimeout(() => {
				this.openPopover();
			}, this.popover.enterDelay);
		}
	}

	/** Handles mouse leave on the trigger. */
	_handleMouseLeave(event: MouseEvent): void {
		if (this.popover.triggerEvent === "hover") {
			if (this._mouseoverTimer) {
				clearTimeout(this._mouseoverTimer);
				this._mouseoverTimer = null;
			}

			if (this._popoverOpen) {
				setTimeout(() => {
					if (!this.popover.closeDisabled) {
						this.closePopover();
					}
				}, this.popover.leaveDelay);
			} else {
				this._halt = true;
			}
		}
	}

	/** Handles mouse presses on the trigger. */
	_handleMousedown(event: MouseEvent): void {
		if (!isFakeMousedownFromScreenReader(event)) {
			// Since right or middle button clicks won't trigger the `click` event,
			// we shouldn't consider the popover as opened by mouse in those cases.
			this._openedBy = event.button === 0 ? "mouse" : undefined;
		}
	}

	/** Handles key presses on the trigger. */
	_handleKeydown(event: KeyboardEvent): void {
		const keyCode = event.keyCode;

		// Pressing enter on the trigger will trigger the click handler later.
		if (keyCode === ENTER || keyCode === SPACE) {
			this._openedBy = "keyboard";
		}
	}

	/** Toggles the popover between the open and closed states. */
	togglePopover(): void {
		return this._popoverOpen ? this.closePopover() : this.openPopover();
	}

	/** Opens the popover. */
	openPopover(): void {
		if (this._popoverOpen || this._halt || this.popoverTriggerDisabled) {
			return;
		}

		this._checkPopover();

		const overlayRef = this._createOverlay();
		const overlayConfig = overlayRef.getConfig();

		this._setPosition(overlayConfig.positionStrategy as FlexibleConnectedPositionStrategy);
		if (this.popover.triggerEvent === "click") {
			overlayConfig.hasBackdrop = this.popover.hasBackdrop ?? true;
		}
		overlayRef.attach(this._getPortal());

		if (this.popover.lazyContent) {
			this.popover.lazyContent.attach(this.popoverTriggerData);
		}

		this._closingActionsSubscription = this._popoverClosingActions().subscribe(() => this.closePopover());
		this._initPopover();

		if (this.popover instanceof PopoverComponent) {
			this.popover._startAnimation();
		}
	}

	/** Closes the popover. */
	closePopover(): void {
		this.popover.closed.emit();
	}

	/**
	 * Focuses the popover trigger.
	 * @param origin Source of the popover trigger's focus.
	 */
	focus(origin?: FocusOrigin, options?: FocusOptions) {
		if (this._focusMonitor && origin) {
			this._focusMonitor.focusVia(this._elementRef, origin, options);
		} else {
			this._elementRef.nativeElement.focus(options);
		}
	}

	private _setCurrentConfig() {
		if (this.popoverTriggerOn) {
			this.popover.triggerEvent = this.popoverTriggerOn;
		}

		this.popover.setCurrentStyles();
	}

	/** Removes the popover from the DOM. */
	private _destroyPopover(reason: PopoverCloseReason) {
		if (!this._overlayRef || !this.popoverOpen) {
			return;
		}

		// Clear the timeout for hover event.
		if (this._mouseoverTimer) {
			clearTimeout(this._mouseoverTimer);
			this._mouseoverTimer = null;
		}

		const popover = this.popover;
		this._closingActionsSubscription.unsubscribe();
		this._overlayRef.detach();

		this._openedBy = undefined;

		if (popover instanceof PopoverComponent) {
			popover._resetAnimation();

			if (popover.lazyContent) {
				// Wait for the exit animation to finish before detaching the content.
				popover._animationDone
					.pipe(
						filter(event => event.toState === "void"),
						take(1),
						// Interrupt if the content got re-attached.
						takeUntil(popover.lazyContent._attached)
					)
					.subscribe({
						next: () => popover.lazyContent!.detach(),
						// No matter whether the content got re-attached, reset the popover.
						complete: () => this._setIsPopoverOpen(false)
					});
			} else {
				this._setIsPopoverOpen(false);
			}
		} else {
			this._setIsPopoverOpen(false);

			if (popover.lazyContent) {
				popover.lazyContent.detach();
			}
		}
	}

	/**
	 * This method sets the popover state to open.
	 */
	private _initPopover(): void {
		this.popover.direction = this.dir;
		this.popover.setElevation();
		this._setIsPopoverOpen(true);
	}

	// set state rather than toggle to support triggers sharing a popover
	private _setIsPopoverOpen(isOpen: boolean): void {
		this._popoverOpen = isOpen;
		this._popoverOpen ? this.popoverOpened.emit() : this.popoverClosed.emit();
	}

	/**
	 * This method checks that a valid instance of MdPopover has been passed into
	 * `popoverTriggerFor`. If not, an exception is thrown.
	 */
	private _checkPopover() {
		if (!this.popover) {
			throwPopoverMissingError();
		}
	}

	/**
	 * This method creates the overlay from the provided popover's template and saves its
	 * OverlayRef so that it can be attached to the DOM when openPopover is called.
	 */
	private _createOverlay(): OverlayRef {
		if (!this._overlayRef) {
			const config = this._getOverlayConfig();
			this._subscribeToPositions(config.positionStrategy as FlexibleConnectedPositionStrategy);
			this._overlayRef = this._overlay.create(config);
		} else {
			const overlayConfig = this._overlayRef.getConfig();
			const positionStrategy = overlayConfig.positionStrategy as FlexibleConnectedPositionStrategy;
			positionStrategy.setOrigin(this._getTargetElement());
		}

		return this._overlayRef;
	}

	/**
	 * This method builds the configuration object needed to create the overlay, the OverlayConfig.
	 * @returns OverlayConfig
	 */
	private _getOverlayConfig(): OverlayConfig {
		return new OverlayConfig({
			positionStrategy: this._overlay
				.position()
				.flexibleConnectedTo(this._getTargetElement())
				.withLockedPosition()
				.withGrowAfterOpen()
				.withTransformOriginOn(".custom-popover-panel"),
			backdropClass: this.popover.backdropClass || "cdk-overlay-transparent-backdrop",
			panelClass: this.popover.overlayPanelClass,
			scrollStrategy: this._scrollStrategy(),
			direction: this._dir
		});
	}

	private _getTargetElement(): ElementRef<HTMLElement> {
		if (this.popoverTargetAt) {
			return this.popoverTargetAt.elementRef;
		}

		return this._elementRef;
	}

	/**
	 * Listens to changes in the position of the overlay and sets the correct classes
	 * on the popover based on the new position. This ensures the animation origin is always
	 * correct, even if a fallback position is used for the overlay.
	 */
	private _subscribeToPositions(position: FlexibleConnectedPositionStrategy): void {
		this._positionSubscription = position.positionChanges.subscribe(change => {
			const posX =
				change.connectionPair.overlayX === "start"
					? "after"
					: change.connectionPair.overlayX === "end"
					? "before"
					: "center";
			const posY =
				change.connectionPair.overlayY === "top"
					? "below"
					: change.connectionPair.overlayY === "bottom"
					? "above"
					: "center";

			const pos: PopoverPosition =
				this.popover.position[0] === "above" || this.popover.position[0] === "below"
					? [posY as PopoverPositionStart, posX]
					: [posX as PopoverPositionStart, posY];

			// required for ChangeDetectionStrategy.OnPush
			this._changeDetectorRef.markForCheck();

			this.popover.setCurrentStyles(pos);
			this.popover.setPositionClasses(pos);
		});
	}

	/**
	 * Sets the appropriate positions on a position strategy
	 * so the overlay connects with the trigger correctly.
	 * @param positionStrategy Strategy whose position to update.
	 */
	private _setPosition(positionStrategy: FlexibleConnectedPositionStrategy) {
		const [originX, origin2ndX, origin3rdX]: HorizontalConnectionPos[] =
			this.popover.position[0] === "before" || this.popover.position[1] === "after"
				? ["start", "center", "end"]
				: this.popover.position[0] === "after" || this.popover.position[1] === "before"
				? ["end", "center", "start"]
				: ["center", "start", "end"];

		const [originY, origin2ndY, origin3rdY]: VerticalConnectionPos[] =
			this.popover.position[0] === "above" || this.popover.position[1] === "below"
				? ["top", "center", "bottom"]
				: this.popover.position[0] === "below" || this.popover.position[1] === "above"
				? ["bottom", "center", "top"]
				: ["center", "top", "bottom"];

		const [overlayX, overlayFallbackX]: HorizontalConnectionPos[] =
			this.popover.position[0] === "below" || this.popover.position[0] === "above"
				? [originX, originX]
				: this.popover.position[0] === "before"
				? ["end", "start"]
				: ["start", "end"];

		const [overlayY, overlayFallbackY]: VerticalConnectionPos[] =
			this.popover.position[0] === "before" || this.popover.position[0] === "after"
				? [originY, originY]
				: this.popover.position[0] === "below"
				? ["top", "bottom"]
				: ["bottom", "top"];

		const originFallbackX = overlayX;
		const originFallbackY = overlayY;

		const offsetX =
			this.popover.xOffset && !isNaN(Number(this.popover.xOffset))
				? Number(this.dir === "ltr" ? this.popover.xOffset : -this.popover.xOffset)
				: 0;
		const offsetY = this.popover.yOffset && !isNaN(Number(this.popover.yOffset)) ? Number(this.popover.yOffset) : 0;

		let positions: ConnectedPosition[] = [{ originX, originY, overlayX, overlayY }];

		if (this.popover.position[0] === "above" || this.popover.position[0] === "below") {
			positions = [
				{ originX, originY, overlayX, overlayY, offsetY },
				{
					originX: origin2ndX,
					originY,
					overlayX: origin2ndX,
					overlayY,
					offsetY
				},
				{
					originX: origin3rdX,
					originY,
					overlayX: origin3rdX,
					overlayY,
					offsetY
				},
				{
					originX,
					originY: originFallbackY,
					overlayX,
					overlayY: overlayFallbackY,
					offsetY: -offsetY
				},
				{
					originX: origin2ndX,
					originY: originFallbackY,
					overlayX: origin2ndX,
					overlayY: overlayFallbackY,
					offsetY: -offsetY
				},
				{
					originX: origin3rdX,
					originY: originFallbackY,
					overlayX: origin3rdX,
					overlayY: overlayFallbackY,
					offsetY: -offsetY
				}
			];
		}

		if (this.popover.position[0] === "before" || this.popover.position[0] === "after") {
			positions = [
				{ originX, originY, overlayX, overlayY, offsetX },
				{
					originX,
					originY: origin2ndY,
					overlayX,
					overlayY: origin2ndY,
					offsetX
				},
				{
					originX,
					originY: origin3rdY,
					overlayX,
					overlayY: origin3rdY,
					offsetX
				},
				{
					originX: originFallbackX,
					originY,
					overlayX: overlayFallbackX,
					overlayY,
					offsetX: -offsetX
				},
				{
					originX: originFallbackX,
					originY: origin2ndY,
					overlayX: overlayFallbackX,
					overlayY: origin2ndY,
					offsetX: -offsetX
				},
				{
					originX: originFallbackX,
					originY: origin3rdY,
					overlayX: overlayFallbackX,
					overlayY: origin3rdY,
					offsetX: -offsetX
				}
			];
		}

		positionStrategy.withPositions(positions).withDefaultOffsetX(offsetX).withDefaultOffsetY(offsetY);
	}

	/** Returns a stream that emits whenever an action that should close the popover occurs. */
	private _popoverClosingActions() {
		const backdrop =
			this.popover.triggerEvent === "click" && this.popover.closeOnBackdropClick === true
				? this._overlayRef!.backdropClick()
				: observableOf();
		const detachments = this._overlayRef!.detachments();
		return merge(backdrop, detachments);
	}

	/** Gets the portal that should be attached to the overlay. */
	private _getPortal(): TemplatePortal {
		// Note that we can avoid this check by keeping the portal on the popover panel.
		// While it would be cleaner, we'd have to introduce another required method on
		// `CustomPopoverPanel`, making it harder to consume.
		if (!this._portal || this._portal.templateRef !== this.popover.templateRef) {
			this._portal = new TemplatePortal(this.popover.templateRef, this._viewContainerRef);
		}

		return this._portal;
	}
}
