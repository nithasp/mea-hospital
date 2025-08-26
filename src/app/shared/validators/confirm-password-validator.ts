import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn } from "@angular/forms";

export function confirmPasswordValidator(controlName: string, matchingControlName: string): ValidatorFn {
	return (abstractControl: AbstractControl): ValidationErrors | null => {
		const formGroup = abstractControl as FormGroup;

		const control = formGroup.controls[controlName] as FormControl;
		const matchingControl = formGroup.controls[matchingControlName] as FormControl;

		if (matchingControl.errors && !matchingControl.errors["passwordMisMatch"]) {
			return null;
		}

		if ((matchingControl.value || control.value) && control.value !== matchingControl.value) {
			matchingControl.setErrors({ passwordMisMatch: true });

			return { passwordMisMatch: true };
		}

		matchingControl.setErrors(null);
		return null;
	};
}
