import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

export function arrayLengthValidator(minLength: number): ValidatorFn {
	return (control: AbstractControl): ValidationErrors | null => {
		const value: string[] | null = control.value;
		if (value && value.length < minLength && value.length !== 0) {
			return { arrayLength: true };
		}
		return null;
	};
}
