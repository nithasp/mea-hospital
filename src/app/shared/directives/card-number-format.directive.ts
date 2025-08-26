import { Directive, HostListener } from "@angular/core";
import { NgControl } from "@angular/forms";

@Directive({
	selector: "[appCardNumberFormat]",
	standalone: true
})
export class CardNumberFormatDirective {
	constructor(private control: NgControl) {}

	@HostListener("input", ["$event.target.value"])
	onInput(value: string) {
		const newValue = value.replace(/\D/g, "");
		const formattedValue = this.formatValue(newValue);
		this.control.control?.setValue(formattedValue, { emitEvent: false });
	}

	formatValue(value: string): string {
		const regex = /(\d{1,4})(\d{1,4})?(\d{1,4})?(\d{1,4})?/;
		const groups = value.match(regex)?.slice(1).filter(Boolean);
		if (groups) {
			return groups.join(" ");
		}
		return value;
	}
}
