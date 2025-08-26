import { Subject } from "rxjs";

import { FocusMonitor } from "@angular/cdk/a11y";
import { BooleanInput, coerceBooleanProperty } from "@angular/cdk/coercion";
import { CommonModule } from "@angular/common";
import { Component, ElementRef, Inject, Input, OnDestroy, Optional, Self } from "@angular/core";
import { AbstractControl, ControlValueAccessor, FormBuilder, FormGroup, NgControl } from "@angular/forms";
import {
	MAT_FORM_FIELD,
	MatFormField,
	MatFormFieldAppearance,
	MatFormFieldControl
} from "@angular/material/form-field";

@Component({
	selector: "app-formatted-control",
	standalone: true,
	imports: [CommonModule],
	template: ``,
	styles: [],
	host: {
		class: "fi-host",
		"[class.floating]": "shouldLabelFloat",
		"[id]": "id"
	}
})
export class BaseFormattedControlComponent<T> implements ControlValueAccessor, MatFormFieldControl<T>, OnDestroy {
	static nextId = 0;
	@Input() appearance: MatFormFieldAppearance = "outline";
	@Input() label: string | null = "";
	@Input() classField = "";
	@Input() hint = "";
	@Input() errorRequired: string = "";
	group: FormGroup;
	stateChanges = new Subject<void>();
	focused = false;
	touched = false;
	controlType = "";
	id = ``;
	@Input() userAriaDescribedBy: string;

	constructor(
		protected _formBuilder: FormBuilder,
		protected _focusMonitor: FocusMonitor,
		private _elementRef: ElementRef<HTMLElement>,
		@Optional() @Inject(MAT_FORM_FIELD) public _formField: MatFormField,
		@Optional() @Self() public ngControl: NgControl
	) {
		if (this.ngControl != null) {
			this.ngControl.valueAccessor = this;
		}
	}

	get empty() {
		return true;
	}

	get shouldLabelFloat() {
		return this.focused || !this.empty;
	}

	private _placeholder: string;

	@Input()
	get placeholder(): string {
		return this._placeholder;
	}

	set placeholder(value: string) {
		this._placeholder = value;
		this.stateChanges.next();
	}

	private _required = false;

	@Input()
	get required(): boolean {
		return this._required;
	}

	set required(value: BooleanInput) {
		this._required = coerceBooleanProperty(value);
		this.stateChanges.next();
	}

	private _disabled = false;

	@Input()
	get disabled(): boolean {
		return this._disabled;
	}

	set disabled(value: BooleanInput) {
		this._disabled = coerceBooleanProperty(value);
		this._disabled ? this.group.disable() : this.group.enable();
		this.stateChanges.next();
	}

	/* TODO: need to set in dependent component  */
	@Input()
	get value(): T | null {
		return null;
	}

	set value(tel: T | null) {}

	get errorState(): boolean {
		return this.group.invalid && this.touched;
	}

	onChange = (_: any) => {};

	onTouched = () => {};

	onFocusIn(event: FocusEvent) {
		if (!this.focused) {
			this.focused = true;
			this.stateChanges.next();
		}
	}

	onFocusOut(event: FocusEvent) {
		if (!this._elementRef.nativeElement.contains(event.relatedTarget as Element)) {
			this.touched = true;
			this.focused = false;
			this.stateChanges.next();
		}
	}

	autoFocusNext(control: AbstractControl, nextElement?: HTMLInputElement): void {
		if (!control.errors && nextElement) {
			this._focusMonitor.focusVia(nextElement, "program");
		}
	}

	autoFocusPrev(control: AbstractControl, prevElement: HTMLInputElement): void {
		if (!control.value || control.value?.length < 1) {
			this._focusMonitor.focusVia(prevElement, "program");
		}
	}

	setDescribedByIds(ids: string[]) {}

	onContainerClick() {}

	writeValue(input: T | null): void {
		this.value = input;
	}

	registerOnChange(fn: any): void {
		this.onChange = fn;
	}

	registerOnTouched(fn: any): void {
		this.onTouched = fn;
	}

	setDisabledState(isDisabled: boolean): void {
		this.disabled = isDisabled;
	}

	_handleInput(control: AbstractControl, nextElement?: HTMLInputElement): void {
		this.autoFocusNext(control, nextElement);
		this.onChange(this.value);
	}

	ngOnDestroy() {
		this.stateChanges.complete();
		this._focusMonitor.stopMonitoring(this._elementRef);
	}
}
