import { AbstractControl } from "@angular/forms";

export function PhoneNumberValidator(control: AbstractControl) {
	const value = control.value;
	if (!value) {
		return null;
	}
	if (typeof value !== "string") {
		return { phoneNumber: true };
	}
	const isValid = /^0\d{9}$/.test(value) && value.startsWith("0");
	return isValid ? null : { phoneNumber: true };
}

export function PhoneExtValidator(control: AbstractControl) {
	if (!control.value) {
		return null;
	}
	const value = control.value.toString();
	const isValid = /^\d+$/.test(value);
	return isValid ? null : { onlyNumbers: true };
}
