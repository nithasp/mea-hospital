/* eslint-disable prettier/prettier */
import { Component, forwardRef, Input, OnInit } from "@angular/core";
import {
	AbstractControl,
	ControlValueAccessor,
	FormControl,
	NG_VALIDATORS,
	NG_VALUE_ACCESSOR,
	ValidationErrors,
	Validator
} from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-input-text-cms",
	templateUrl: "./input-text-cms.component.html",
	styleUrls: ["./input-text-cms.component.scss"],
	providers: [
		{
			provide: NG_VALUE_ACCESSOR,
			useExisting: forwardRef(() => InputTextCmsComponent),
			multi: true
		},
		{
			provide: NG_VALIDATORS,
			useExisting: forwardRef(() => InputTextCmsComponent),
			multi: true
		},
		{ provide: TRANSLOCO_SCOPE, useValue: "cms" }
	]
})
export class InputTextCmsComponent implements ControlValueAccessor, Validator, OnInit {
	@Input() label: string;
	@Input() isDisabled: boolean;
	@Input() maxLength: number = 50;
	@Input() required: boolean;
	@Input() placeholder: string;
	@Input() control: AbstractControl | null = null;
	@Input() value: string;

	touched: boolean = false;
	invalid: boolean = false;

	onTouched = () => {
		this.touched = true;
	};

	validate(control: AbstractControl): ValidationErrors | null {
		this.control = control as FormControl;
		if (this.required && !control.value) {
			return { required: true }; // add this line to handle required validation
		}
		if (control.value && control.value.length > this.maxLength) {
			return { maxLength: { given: control.value, max: this.maxLength } };
		}
		return null;
	}

	getErrorMessage(): string {
		if (this.control && this.control.touched && this.control.invalid) {
			if (this.control.hasError("required") && !this.control.value) {
				// notice the change here
				return `The ${this.label} field is required.`;
			}
			if (this.control.hasError("maxLength")) {
				const maxLengthError = this.control.getError("maxLength");
				return `The ${this.label} field should not exceed ${maxLengthError.max} characters.`;
			}
		}
		return "";
	}

	onChange = (_: any) => {};

	ngOnInit() {
		if (!this.maxLength) {
			this.maxLength = 50;
		}
	}

	writeValue(value: string): void {
		this.value = value;
	}

	registerOnChange(fn: any): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: any): void {
		this.onTouched = fn;
	}

	setDisabledState?(isDisabled: boolean): void {
		this.isDisabled = isDisabled;
	}
}
