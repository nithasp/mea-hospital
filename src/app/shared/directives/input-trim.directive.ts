import { Directive, HostListener } from "@angular/core";
import { NgControl } from "@angular/forms";
import { isNullOrUndefined } from "@shared/functions/utility.functions";

@Directive({
	selector: "input[appInputTrim], textarea[appInputTrim]",
	standalone: true
})
export class InputTrimDirective {
	constructor(private control: NgControl) {}

	@HostListener("focusout", ["$event"])
	_onFocusOut(event: Event) {
		const element = <HTMLInputElement>event.target;
		const val = element.value.trim();
		const control = this.control.control;
		if (control && !isNullOrUndefined(val) && control.value !== val) {
			control.patchValue(val);
		}
	}
}
