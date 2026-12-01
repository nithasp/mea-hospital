import { GenderEnum } from "@shared/enums/gender.enum";
import { isArray } from "@shared/functions/utility.functions";
import { RelativeContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { PatientViewModel } from "@shared/models/view/patient.view";

export class PatientSyncPayload {
	user_id: string | null;
	profile_id: number | null;
	patient_id: string;
	patient_uuid: string;
	patient: PatientSyncInfoPayload;

	static mapFromViewModel(viewData: PatientViewModel | any): PatientSyncPayload {
		const payload = new PatientSyncPayload();
		payload.patient_uuid = viewData.idUlid;
		payload.patient_id = viewData.patientId;
		payload.profile_id = +viewData.profile_id ?? null;
		payload.patient = PatientSyncInfoPayload.mapFromViewModel(viewData);
		return payload;
	}
}

export class PatientSyncInfoPayload {
	title: string | null;
	first_name: string | null;
	middle_name: string | null;
	lastname: string;
	date_of_birth: string | null;
	gender: string | null;
	blood_group: string | null;
	id_type: string | null;
	id_value: string | null;
	address_portal_code: string | null;
	address_province: string | null;
	address_district: string | null;
	address_sub_district: string | null;
	address_additional: string | null;
	married_status: string | null;
	country: string | null;
	nationality: string | null;
	religion: string | null;
	profession: string | null;
	profession_no: string | null;
	profession_address: string | null;
	phone: string;
	email: string | null;
	contacts: PatientSyncContactPayload;

	static mapFromViewModel(viewData: PatientViewModel): PatientSyncInfoPayload {
		const payload = new PatientSyncInfoPayload();
		payload.title = viewData.title?.replace(/\.$/, "").toUpperCase();
		payload.first_name = viewData.firstName || viewData.firstName_th;
		payload.middle_name = viewData.middleName || viewData.middleName_th;
		payload.lastname = viewData.lastName || viewData.lastName_th;
		payload.date_of_birth = viewData.dob;
		payload.gender = viewData.gender === GenderEnum.MALE ? "M" : viewData.gender === GenderEnum.FEMALE ? "F" : null;
		payload.blood_group = viewData.bloodGroupValue ? viewData.bloodGroupValue + " " + viewData.rhFactorValue : null;
		payload.id_type =
			(viewData.citizenId && "THAI_NO") ||
			(viewData.passport && "PASSPORT_NO") ||
			(viewData.nonThaiId && "NON_THAI_NO");
		payload.id_value = viewData.citizenId || viewData.passport || viewData.nonThaiId;
		if (viewData.address?.length) {
			payload.address_portal_code = viewData.address[0].postalCodeValue;
			payload.address_province = viewData.address[0].provinceValue;
			payload.address_district = viewData.address[0].districtValue;
			payload.address_sub_district = viewData.address[0].subDistrictValue;
			payload.country = viewData.address[0].countryValue;
		}
		payload.married_status = viewData.maritalStatusValue?.toUpperCase() || null;
		payload.nationality = viewData.nationalityValue || null;
		payload.religion = viewData.religionValue || null;
		payload.profession = viewData.occupation || null;
		payload.phone = viewData.phoneNumberWithCountryCode;
		payload.email = viewData.email || null;
		payload.contacts = PatientSyncContactPayload.mapFromViewModel(viewData);
		return payload;
	}
}

export class PatientSyncContactPayload {
	phone: string | null;
	phoneCountry: string | null;
	emergencyContacts: PatientSyncEmergencyContactPayload[];

	static mapFromViewModel(viewData: PatientViewModel): PatientSyncContactPayload {
		const payload = new PatientSyncContactPayload();
		if (viewData.contactDetails?.contactNumbers) {
			payload.phone = viewData.contactDetails?.contactNumbers[0]?.phoneNumber;
			payload.phoneCountry = viewData.contactDetails?.contactNumbers[0]?.countryCode;
		} else {
			payload.phone = null;
			payload.phoneCountry = null;
		}
		payload.emergencyContacts = isArray(viewData.relativeDetails)
			? viewData.relativeDetails.map(relative => PatientSyncEmergencyContactPayload.mapFromViewModel(relative))
			: [];

		return payload;
	}
}

export class PatientSyncEmergencyContactPayload {
	firstname: string | null;
	title: string | null;
	middleName?: string | null;
	lastname: string | null;
	relationship: string | null;
	phone: string | null;
	phoneCountry: string | null;

	static mapFromViewModel(viewData: RelativeContactPersonViewModel): PatientSyncEmergencyContactPayload {
		const payload = new PatientSyncEmergencyContactPayload();
		payload.title = viewData.title || null;
		payload.firstname = viewData.firstName || viewData.firstName_th || null;
		payload.middleName = viewData.middleName || viewData.middleName_th || null;
		payload.lastname = viewData.lastName || viewData.lastName_th || null;
		payload.relationship = viewData.relationValue || null;
		payload.phone = viewData.mobile || null;
		payload.phoneCountry = viewData.mobileCountryCode || null;
		return payload;
	}
}
