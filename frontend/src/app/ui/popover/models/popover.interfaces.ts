import { Direction } from "@angular/cdk/bidi";
import { EventEmitter, TemplateRef } from "@angular/core";

export type PopoverPositionStart = "above" | "below" | "before" | "after";

/** Second value of popover's position. */
export type PopoverPositionEnd = PopoverPositionStart | "center";

/** Popover's position. */
export type PopoverPosition = [PopoverPositionStart, PopoverPositionEnd];

/** Popover's trigger event. */
export type PopoverTriggerEvent = "click" | "hover" | "none";

/** Reason why the popover was closed. */
export type PopoverCloseReason = void | "click" | "keydown" | "tab";

/**
 * Interface for a popover panel that can be used with `popoverTriggerFor`.
 * @docs-private
 */
export interface PopoverPanel {
	triggerEvent: PopoverTriggerEvent;
	enterDelay: number;
	leaveDelay: number;
	position: PopoverPosition;
	xOffset: number;
	yOffset: number;
	closeOnPanelClick: boolean;
	closeOnBackdropClick: boolean;
	closeDisabled: boolean;
	backdropClass?: string;
	overlayPanelClass?: string | string[];
	hasBackdrop?: boolean;
	templateRef: TemplateRef<any>;
	lazyContent?: any;
	direction?: Direction;
	readonly panelId?: string;
	readonly closed: EventEmitter<PopoverCloseReason>;
	setCurrentStyles: (pos?: PopoverPosition) => void;
	setPositionClasses: (pos?: PopoverPosition) => void;
	setElevation: () => void;
}

/** Default `app-popover` options that can be overridden. */
export interface PopoverDefaultOptions {
	triggerEvent?: PopoverTriggerEvent;
	enterDelay?: number;
	leaveDelay?: number;
	position?: PopoverPosition;
	xOffset?: number;
	yOffset?: number;
	arrowWidth?: number;
	arrowHeight?: number;
	arrowOffsetX?: number;
	arrowOffsetY?: number;
	closeOnPanelClick?: boolean;
	closeOnBackdropClick?: boolean;
	overlayPanelClass?: string;
	backdropClass?: string;
	hasBackdrop?: boolean;
	focusTrapEnabled?: boolean;
	focusTrapAutoCaptureEnabled?: boolean;
	elevation?: number;
}
