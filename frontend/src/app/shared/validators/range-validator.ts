import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn } from "@angular/forms";

export function rangeValidator(minRange: number, maxRange: number) {
	return (control: AbstractControl) => {
		const value = Number(control.value);
		return value >= minRange && value <= maxRange ? null : { rangeValidator: { valid: false } };
	};
}

export function customRangeValidator(controlName: string, minRange: number, maxRange: number): ValidatorFn {
	return (abstractControl: AbstractControl): ValidationErrors | null => {
		const formGroup = abstractControl as FormGroup;
		const control = formGroup.controls[controlName] as FormControl;
		if (control.value < minRange || control.value > maxRange) {
			control.setErrors({ inValidRange: true });
			return { inValidRange: true };
		}
		control.setErrors(null);
		return null;
	};
}

export function cardExpiryRangeValidator(): ValidatorFn {
	return (control: AbstractControl): ValidationErrors | null => {
		const value: string = control.value;

		if (!value) {
			control.setErrors({ required: true });
			return { required: true };
		}
		// // Check if the value matches the MM/YY pattern
		const regex = /^(0[1-9]|1[0-2])\/(\d{2})$/;
		if (!regex.test(value)) {
			control.setErrors({ invalidExpiration: true });
			return { invalidExpiration: true };
		}

		// Extract month and year
		const [month, year] = value.split("/").map(Number);
		const currentMonth = new Date().getMonth() + 1; // January is 0, so we add 1
		const currentYear = new Date().getFullYear() % 100; // Get the last two digits of the current year

		// Validate month and year
		if (
			isNaN(month) ||
			isNaN(year) ||
			month < 1 ||
			month > 12 ||
			year < currentYear ||
			(year === currentYear && month < currentMonth)
		) {
			control.setErrors({ invalidExpiration: true });
			return { invalidExpiration: true };
		}
		control.setErrors(null);
		return null;
	};
}
export function cardNumberLengthCheck(minCardNo: number, maxCardNo: number): ValidatorFn {
	return (control: AbstractControl): ValidationErrors | null => {
		const value: string = (control.value as string)?.trim();
		if (value?.length < minCardNo) {
			control.setErrors({ minlength: true });
			return { minlength: true };
		}
		if (value?.length >= maxCardNo) {
			control.setErrors({ maxlength: true });
			return { maxlength: true };
		}
		control.setErrors(null);
		return null;
	};
}
