/**
 * Throws an exception for the case when popover trigger doesn't have a valid app-popover instance
 */
export function throwPopoverMissingError() {
	throw Error(`popover-trigger: must pass in an app-popover instance.

    Example:
      <app-popover #popover="popover"></app-popover>
      <button [popoverTriggerFor]="popover"></button>`);
}

/**
 * Throws an exception for the case when popover's popoverPosition[0] value isn't valid.
 * In other words, it doesn't match 'above', 'below', 'before' or 'after'.
 */
export function throwPopoverInvalidPositionStart() {
	throw Error(`popoverPosition[0] value must be either 'above', 'below', 'before' or 'after'.
    Example: <app-popover [position]="['below', 'after']" #popover="popover"></app-popover>`);
}

/**
 * Throws an exception for the case when popover's popoverPosition[1] value isn't valid.
 * In other words, it doesn't match 'above', 'below', 'before', 'after' or 'center'.
 */
export function throwPopoverInvalidPositionEnd() {
	throw Error(`popoverPosition[1] value must be either 'above', 'below', 'before', 'after' or 'center'.
    Example: <app-popover [position]="['below', 'after']" #popover="popover"></app-popover>`);
}
