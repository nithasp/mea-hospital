import { Validators } from "@angular/forms";
import { StaffAssignInfoFormComponent } from "@shared/components/feature/staff-management/assign/staff-assign-block/staff-assign-info-form/staff-assign-info-form.component";
import { StaffBasicInfoFormComponent } from "@shared/components/feature/staff-management/basic-info/staff-basic-info-form/staff-basic-info-form.component";
import { StaffContactInfoFormComponent } from "@shared/components/feature/staff-management/basic-info/staff-contact-info-form/staff-contact-info-form.component";
import { IdentificationFormComponent } from "@shared/components/feature/staff-management/identifications/identification-block/identification-form/identification-form.component";
import { RegistrationFormComponent } from "@shared/components/feature/staff-management/identifications/registration-block/registration-form/registration-form.component";
import { CertificateFormComponent } from "@shared/components/feature/staff-management/qualifications/certificate-block/certificate-form/certificate-form.component";
import { QualificationFormComponent } from "@shared/components/feature/staff-management/qualifications/qualification-block/qualification-form/qualification-form.component";

export function isValidStaffForm(
	basicFormComponent: StaffBasicInfoFormComponent | undefined,
	contactFormComponent: StaffContactInfoFormComponent | undefined
): boolean {
	basicFormComponent?.basicDetailFormGroup?.markAllAsTouched();
	const isBasicDetailsValid = basicFormComponent?.basicDetailFormGroup.valid as boolean;
	const isStaffContactValid = isValidStaffContact(contactFormComponent);
	return isStaffContactValid && isBasicDetailsValid;
}

export function isValidStaffIdentification(
	identificationFormComponent: IdentificationFormComponent | undefined,
	registrationFormComponent: RegistrationFormComponent | undefined
): boolean {
	let isValid = true;

	identificationFormComponent?.identificationFormGroup?.markAllAsTouched();

	// const isValidRegistration = isValidStaffRegistration(registrationFormComponent);

	if (identificationFormComponent?.identificationFormGroup.invalid) {
		isValid = false;
	}
	return isValid;
}

export function isValidStaffContact(contactFormComponent: StaffContactInfoFormComponent | undefined): boolean {
	let isValid = true;
	contactFormComponent?.staffContactFormGroup.markAllAsTouched();
	/*	let isContactAdded = !!contactFormComponent?.locallyAddedContacts?.length;
	let isSocialAdded = !!contactFormComponent?.locallyAddedSocialMedia?.length;

	if (isContactAdded) {
		contactFormComponent?.staffContactFormGroup.controls.contactNumber.reset();
	} else {
		contactFormComponent?.staffContactFormGroup.controls.contactNumber.markAllAsTouched();
		isValid = false;
	}*/
	let isValidEmail = contactFormComponent?.staffContactFormGroup.controls.email.valid;
	if (!isValidEmail) {
		contactFormComponent?.staffContactFormGroup.controls.email.markAllAsTouched();
	}
	/*
	if (isSocialAdded) {
		contactFormComponent?.staffContactFormGroup.controls.personalSocialMedia.reset();
	} else {
		contactFormComponent?.staffContactFormGroup.controls.personalSocialMedia.markAllAsTouched();
		isValid = false;
	}*/
	if (!isValidEmail) {
		isValid = false;
	}
	return isValid;
}

export function isValidStaffRegistration(registrationFormComponent: RegistrationFormComponent | undefined): boolean {
	if (!!registrationFormComponent?.locallyAddedStaffRegistration.length) {
		registrationFormComponent.registrationFormGroup.controls.title.removeValidators(Validators.required);
		registrationFormComponent.registrationFormGroup.controls.number.removeValidators(Validators.required);
	} else {
		registrationFormComponent?.registrationFormGroup.controls.title.addValidators(Validators.required);
		registrationFormComponent?.registrationFormGroup.controls.number.addValidators(Validators.required);
		registrationFormComponent?.registrationFormGroup.markAllAsTouched();
	}
	return !!registrationFormComponent?.locallyAddedStaffRegistration.length;
}

export function isValidStaffQualifications(
	qualificationFormComponent: QualificationFormComponent | undefined,
	certificateFormComponent: CertificateFormComponent | undefined
): boolean {
	let isValid = true;
	const isValidStaffQualification = isValidQualification(qualificationFormComponent);
	const isValidStaffCertificate = isValidCertificate(certificateFormComponent);

	if (!isValidStaffCertificate || !isValidStaffQualification) {
		isValid = false;
	}
	return isValid;
}

export function isValidQualification(qualificationFormComponent: QualificationFormComponent | undefined): boolean {
	let isValid = true;
	let isQualification = !!qualificationFormComponent?.locallyAddedQualifications?.length;
	if (isQualification) {
		qualificationFormComponent?.qualificationFormGroup?.reset();
	} else {
		isValid = false;
	}

	return isValid;
}

export function isValidCertificate(certificateFormComponent: CertificateFormComponent | undefined): boolean {
	let isValid = true;

	let isCertificate = !!certificateFormComponent?.locallyAddedCertificates?.length;
	if (isCertificate) {
		certificateFormComponent?.certificateFormGroup?.reset();
	} else {
		isValid = false;
	}

	return isValid;
}

export function isValidStaffPosition(staffPositionFormComponent: StaffAssignInfoFormComponent | undefined): boolean {
	let isValid = true;

	let isAssign = !!staffPositionFormComponent?.locallyAddedStaffAssign?.length;
	if (!isAssign) {
		staffPositionFormComponent?.staffAssignFormGroup.markAllAsTouched();
	}

	if (staffPositionFormComponent?.staffAssignFormGroup.valid) {
		isAssign = true;
	} else if (isAssign) {
		staffPositionFormComponent?.staffAssignFormGroup?.reset();
	}

	if (!isAssign) {
		isValid = false;
	}
	return isValid;
}
