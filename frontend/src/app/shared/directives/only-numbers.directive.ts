import { Directive, HostListener } from "@angular/core";

@Directive({
	selector: "[appOnlyNumbers]"
})
export class OnlyNumbersDirective {
	@HostListener("input", ["$event"]) onInputChange(event: KeyboardEvent) {
		const initialValue = (event.target as HTMLInputElement).value;
		const formattedValue = initialValue.replace(/[^0-9]*/g, "");

		(event.target as HTMLInputElement).value = formattedValue.startsWith("0") ? formattedValue : "0" + formattedValue;
		if (initialValue !== (event.target as HTMLInputElement).value) {
			event.stopPropagation();
		}
	}
}
