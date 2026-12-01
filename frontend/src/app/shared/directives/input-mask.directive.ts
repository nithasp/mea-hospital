import { Directive, ElementRef, EventEmitter, HostListener, Input, Output } from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";

@Directive({
	selector: "[appInputMask]",
	standalone: true,
	providers: [
		{
			provide: NG_VALUE_ACCESSOR,
			useExisting: InputMaskDirective,
			multi: true
		}
	]
})
export class InputMaskDirective implements ControlValueAccessor {
	onTouched: any;
	onChange: any;
	patternRegex: RegExp;
	actualValue: string;
	maskedValue: string;
	@Input("appInputMask") maskPattern: string = "";
	@Output() maskedValueChange = new EventEmitter<{ maskedValue: string | null; actualValue: string | null }>();

	constructor(private el: ElementRef) {}

	writeValue(value: any): void {
		if (!value) return;
		const maskedValue = this.applyMask(value || ""); // Apply mask when value is patched
		this.el.nativeElement.value = maskedValue;
		const actualValue = this.extractActualValue(maskedValue);
		this.maskedValueChange.emit({ maskedValue: maskedValue, actualValue: actualValue });
	}

	registerOnChange(fn: any): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: any): void {
		this.onTouched = fn;
	}

	@HostListener("keyup", ["$event"])
	onKeyup($event: any) {
		if (!this.maskPattern) {
			const inputValue = $event.target.value.replace(/\D/g, "");
			this.onChange(inputValue);
			this.maskedValueChange.emit({ maskedValue: null, actualValue: inputValue });
			return;
		}
		let inputValue = $event.target.value.replace(/\D/g, "");
		let pad = this.maskPattern.replace(/\D/g, "").replace(/9/g, "_");
		let inputValueMask = inputValue + pad.substring(0, pad.length - inputValue.length);

		if ($event.keyCode === 8) {
			this.onChange(inputValue);
			return;
		}

		if (inputValue.length <= pad.length) {
			this.onChange(inputValue);
		}

		let inputValueMaskPos = 0;
		let result = "";
		for (let i = 0; i < this.maskPattern.length; i++) {
			if (isNaN(parseInt(this.maskPattern.charAt(i)))) {
				result += this.maskPattern.charAt(i);
			} else {
				result += inputValueMask[inputValueMaskPos++];
			}
		}

		if (result.indexOf("_") > -1) {
			result = result.substr(0, result.indexOf("_"));
		}

		$event.target.value = result;
		this.maskedValueChange.emit({ maskedValue: $event.target.value, actualValue: inputValue });
	}

	private applyMask(value: string): string {
		if (!this.maskPattern || !value || (this.maskPattern && value.match(this.createPatternRegex(this.maskPattern)))) {
			return value;
		}

		let inputValue = value.replace(/\D/g, "");
		let pad = this.maskPattern.replace(/\D/g, "").replace(/9/g, "_");
		let inputValueMask = inputValue + pad.substring(0, pad.length - inputValue.length);

		let result = "";
		let valueIndex = 0;

		for (let i = 0; i < this.maskPattern.length; i++) {
			if (isNaN(parseInt(this.maskPattern.charAt(i)))) {
				result += this.maskPattern.charAt(i);
			} else {
				result += inputValueMask[valueIndex++];
			}
		}

		return result;
	}

	private createPatternRegex(maskPattern: string): RegExp {
		// Escape special characters in the mask pattern
		const escapedPattern = maskPattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

		// Replace digits in the pattern with \d
		const regexPattern = escapedPattern.replace(/9/g, "\\d");

		return new RegExp(`^${regexPattern}$`);
	}

	private extractActualValue(maskedValue: string): string {
		if (!this.maskPattern || !maskedValue || maskedValue.length !== this.maskPattern.length) {
			return maskedValue; // Return as is if the value is not masked or has a different length
		}

		let inputValueMaskPos = 0;
		let actualValue = "";

		for (let i = 0; i < maskedValue.length; i++) {
			if (!isNaN(parseInt(this.maskPattern.charAt(i)))) {
				actualValue += maskedValue[i];
			}
		}

		return actualValue;
	}
}
