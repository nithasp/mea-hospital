/* eslint-disable prettier/prettier */
/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
import { Component, EventEmitter, forwardRef, Input, OnInit, Output } from "@angular/core";
import {
	AbstractControl,
	ControlValueAccessor,
	NG_VALIDATORS,
	NG_VALUE_ACCESSOR,
	ValidationErrors,
	Validator
} from "@angular/forms";

@Component({
	selector: "app-input-select-cms",
	templateUrl: "./input-select-cms.component.html",
	styleUrls: ["./input-select-cms.component.scss"],
	providers: [
		{
			provide: NG_VALUE_ACCESSOR,
			useExisting: forwardRef(() => InputSelectCmsComponent),
			multi: true
		},
		{
			provide: NG_VALIDATORS,
			useExisting: forwardRef(() => InputSelectCmsComponent),
			multi: true
		}
	]
})
export class InputSelectCmsComponent implements OnInit, ControlValueAccessor, Validator {
	@Input() label: string;
	@Input() options: any[] = [];
	@Output() valueChange = new EventEmitter<any>();

	public controlValue: any;
	public onChange: (value: any) => void;
	public onTouched: () => void;

	ngOnInit() {}

	writeValue(value: any): void {
		this.controlValue = value;
	}

	registerOnChange(fn: any): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: any): void {
		this.onTouched = fn;
	}

	onValueChange(value: string) {
		this.controlValue = value;
		this.onChange(value);
		this.valueChange.emit(value);
	}

	validate(control: AbstractControl): ValidationErrors {
		return this.controlValue == null || this.controlValue === "" ? { required: true } : {};
	}

	getErrorMessage(control: AbstractControl): string {
		if (control && control.hasError("required")) {
			return "Please select a value.";
		}
		return "";
	}
}
