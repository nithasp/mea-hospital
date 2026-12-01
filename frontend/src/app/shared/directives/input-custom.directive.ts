import { Directive, HostListener, Input } from "@angular/core";
import { NgControl } from "@angular/forms";
import { InputCustomDirectiveEnum } from "@shared/enums/input-directive-enum";

@Directive({
	selector: "[appInputCustom]",
	standalone: true
})
export class InputCustomDirective {
	constructor(private control: NgControl) {}

	@Input() inputCustomDirType: keyof typeof InputCustomDirectiveEnum;

	@HostListener("input", ["$event.target.value"])
	onInput(value: string) {
		if (!this.inputCustomDirType) return;
		const newValue = value.replace(/\D/g, "");
		const formattedValue = this.getCustomFunction(newValue);
		this.control.control?.setValue(formattedValue, { emitEvent: false });
	}

	getCustomFunction(value: string) {
		switch (this.inputCustomDirType) {
			case InputCustomDirectiveEnum.CARD_NUMBER:
				return this.formatCreditCardNumber(value);
			case InputCustomDirectiveEnum.CARD_EXPIRY:
				return this.formatCreditCardExpriyDate(value);
			default:
				return null;
		}
	}

	formatCreditCardNumber(value: string): string {
		const regex = /(\d{1,4})(\d{1,4})?(\d{1,4})?(\d{1,4})?/;
		const groups = value.match(regex)?.slice(1).filter(Boolean);
		if (groups) {
			return groups.join(" ").trim();
		}
		return value;
	}

	formatCreditCardExpriyDate(value: string): string {
		const regex = /(\d{2})(\d{2})/;
		const groups = value.match(regex)?.slice(1).filter(Boolean);
		if (groups) {
			return groups.join("/");
		}
		return value;
	}
}
