import { PhoneNumber } from "libphonenumber-js";

import { parsePhoneNumber } from "@shared/functions/form.functions";
import { PatientContactInfoMobileFormModel } from "@shared/models/forms/contact-person.form";
import { PatientContactNumbersViewModel } from "../view/patient.view";

export class PatientContactNumbersPayload {
	idInt: string | null;
	contactType: number | null;
	phoneType: number | null;
	countryCode: string | null;
	phoneNumber: string | null;
	isPriorityContact: boolean | null;
	phoneExtension: string | null;

	static mapFromFormModel(formData: PatientContactInfoMobileFormModel) {
		const payload = new PatientContactNumbersPayload();
		payload.idInt = formData.idInt;
		payload.contactType = formData.contactType;
		payload.phoneType = formData.phoneType;
		payload.phoneExtension = formData.phoneNumberExtension;
		if (formData.phoneWithCountryCode) {
			const phoneNumber = parsePhoneNumber(formData.phoneWithCountryCode as string) as PhoneNumber;
			if (phoneNumber) {
				payload.countryCode = `+${phoneNumber.countryCallingCode}`;
				payload.phoneNumber = phoneNumber.nationalNumber;
			}
		}
		payload.isPriorityContact = formData.isPriorityContact;

		return payload;
	}

	static mapFromViewModel(viewData: PatientContactNumbersViewModel) {
		const payload = new PatientContactNumbersPayload();
		payload.idInt = viewData.idInt+"";
		payload.contactType = viewData.contactType.idInt;
		payload.phoneType = viewData.phoneType.idInt;
		payload.phoneExtension = viewData.phoneExtension;
		if (viewData.phoneWithCountryCode) {
			const phoneNumber = parsePhoneNumber(viewData.phoneWithCountryCode as string) as PhoneNumber;
			if (phoneNumber) {
				payload.countryCode = `+${phoneNumber.countryCallingCode}`;
				payload.phoneNumber = phoneNumber.nationalNumber;
			}
		}
		payload.isPriorityContact = viewData.isPriorityContact;

		return payload;
	}
}
