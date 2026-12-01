import { Directive, ElementRef } from "@angular/core";

@Directive({
	selector: "popover-target, [popoverTarget]",
	exportAs: "popoverTarget"
})
export class PopoverTargetDirective {
	constructor(public elementRef: ElementRef) {}
}
