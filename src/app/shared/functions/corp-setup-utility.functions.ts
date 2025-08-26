import { FormGroup } from "@angular/forms";
import { AddressFormComponent } from "@shared/components/feature/address-block/address-form/address-form.component";
import { ContactPersonFormComponent } from "@shared/components/feature/contact-person-block/contact-person-form/contact-person-form.component";
import { DepartmentSpecialityFormComponent } from "@shared/components/feature/department-speciality-block/department-speciality-form/department-speciality-form.component";
import { ClinicBasicDetailForm } from "@shared/models/forms/clinic.form";
import { HospitalBasicDetailForm } from "@shared/models/forms/hospital.form";

export function isValidHospitalClinic(
	basicDetailGroup: FormGroup<HospitalBasicDetailForm> | FormGroup<ClinicBasicDetailForm> | undefined,
	addressFormComponent: AddressFormComponent | undefined,
	contactPersonFormComponent: ContactPersonFormComponent | undefined,
	departmentSpecialityFormComponent: DepartmentSpecialityFormComponent | undefined,
  autoChargeFormGroup?: FormGroup<HospitalBasicDetailForm> | undefined,
): boolean {
	let isValid = true;
	/* handle basic info validation */
	basicDetailGroup?.markAllAsTouched();
  autoChargeFormGroup?.markAllAsTouched();

	// const isValidAddress = isValidAddressForm(addressFormComponent);

	/* handle contact person validation */
	/* if the user has not added at least one contact person, then trigger validation of form on save */
	let isContactPersonAdded = !!contactPersonFormComponent?.locallyAddedContactPersons?.length;
	if (!isContactPersonAdded) {
		contactPersonFormComponent?.contactPersonForm.markAllAsTouched();
	}
	/* if the form is valid, then add value to the locally added list */
	/*if (contactPersonFormComponent?.contactPersonForm.valid) {
		contactPersonFormComponent?.addNewForm();
		isContactPersonAdded = true;
	} else if (isContactPersonAdded) {
		/!* if user has already added items locally and form is partially filled, then the reset form to prevent partial data *!/
		contactPersonFormComponent?.resetForm();
	}*/

	/* handle department speciality validation */
	/* if the user has not added at least one department, then trigger validation of form on save */
	let isDepartmentSpecialityAdded = !!departmentSpecialityFormComponent?.locallyAddedSpecialities?.length;
	if (!isDepartmentSpecialityAdded) {
		departmentSpecialityFormComponent?.specialityFormGroup.markAllAsTouched();
	}
	/* if the form is valid, then add value to the locally added list */
	/*if (departmentSpecialityFormComponent?.specialityFormGroup.valid) {
		departmentSpecialityFormComponent?.addNewForm();
		isDepartmentSpecialityAdded = true;
	} else if (isDepartmentSpecialityAdded) {
		/!* if user has already added items locally and form is partially filled, then the reset form to prevent partial data *!/
		departmentSpecialityFormComponent?.resetForm();
	}*/

	// if (basicDetailGroup?.invalid || !isContactPersonAdded || !isDepartmentSpecialityAdded) {
	if (basicDetailGroup?.invalid) {
		isValid = false;
	}
	return isValid;
}
