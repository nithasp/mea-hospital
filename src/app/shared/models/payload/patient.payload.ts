import { PhoneNumber } from "libphonenumber-js";

import { TIME_PAYLOAD_FORMAT, TIME_RESPONSE_FORMAT } from "@shared/constants/date-time";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";
import { formatDate, parseDate } from "@shared/functions/date.functions";
import { parsePhoneNumber } from "@shared/functions/form.functions";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import { AddressFormModel } from "@shared/models/forms/address.form";
import {
	PatientContactInfoMobileFormModel,
	RelativeContactPersonFormModel
} from "@shared/models/forms/contact-person.form";
import {
	PatientDocumentFormModel,
	PatientFormModel,
	PatientMedBenefitFormModel
} from "@shared/models/forms/patient.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { AddressPayload } from "@shared/models/payload/address.payload";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { RelativeContactPersonPayload } from "@shared/models/payload/contact-person.payload";
import { PatientContactNumbersPayload } from "@shared/models/payload/patient-contact-numbers.payload";
import { PaymentTypePayload } from "@shared/models/payload/payment-type.payload";
import { PatientContactNumbersViewModel, PatientDocumentViewModel, PatientViewModel } from "@shared/models/view/patient.view";
import { AddressTypeEnum } from "@shared/enums/address-type.enum";

export class PatientInfoPayload extends ConcurrencyPayload {
	profilePicDocId: string | null;
	title: number;
	firstName_th: string;
	lastName_th: string;
	middleName_th: string;
	preferLanguage: string;
	citizenId: string;
	nonThaiId: string;
	passport: string;
	firstName: string;
	lastName: string;
	middleName: string;
  generalAppearance: string;
	dob: string | null;
	dod: string | null;
	isBirthdayUnknown: boolean;
	gender: number;
	bloodGroup: number;
	rhFactor: number;
	nationality: number;
	ethnicity: number;
	religion: number;
	maritalStatus: number;
	note: string;
	organizationIdUlid: string;
	lastVisitDatetime: string;
	isDisable: boolean;
	registeredOn: string;
	registrationMethod: number;
	patientStatus: number;
	patientStatusNote: string;
	patientIdUlid: string;
	orgPatientBillingCodeIdUlid: string | null;
	masPatientBillingCodeId: number | null;
	patientStatusRecordedBy: string;
	isConcealPatient: boolean;
	occupation: string;
	employeeId: string;
  employerInformation: string;
  typesOfEmployers: number;
  registeredUnit: string;
	branchEmployee: string;
	employeePosition: string;
	email: string;
	mobileCountryCode: string | null;
	mobile: string | null;
	dobTime: string | null;
	dodTime: string | null;
	msoIdUlid: string;
	addresses: IDeletableEntity<AddressPayload, string>;
	contactDetails: PatientContactDetailsPayload;
	patientRelations: IDeletableEntity<RelativeContactPersonPayload, string> | null;
	paymentData: IDeletableEntity<PaymentTypePayload, string> | null;
	patientDocuments: IDeletableEntity<PatientDocumentPayload, string> | null;

	static mapFromPayload(
		patientBasicInfo: PatientFormModel,
		//change
		patientAddress: AddressFormModel[],
		patientRelation: RelativeContactPersonFormModel[],
		medicalBenefitData: PatientMedBenefitFormModel[],
		documentData: PatientDocumentFormModel[],
		deletedRelationId: string[],
		deletedDocumentId: string[],
		email: string,
		patientContactMobileNumbers: PatientContactInfoMobileFormModel[],
		deleteMobileNumbers: string[],
		deletedPatientAddress: string[]
	): PatientInfoPayload {
		const payload = new PatientInfoPayload();
		payload.profilePicDocId = patientBasicInfo.logoDocIdUlid ? patientBasicInfo.logoDocIdUlid.idUlid : null;
		payload.title = patientBasicInfo.initialsId as number;
		payload.firstName = patientBasicInfo.firstName as string;
		payload.lastName = patientBasicInfo.lastName as string;
		payload.middleName = patientBasicInfo.middleName as string;
		payload.citizenId = patientBasicInfo.citizenCardNo as string;
		payload.nonThaiId = patientBasicInfo.nonThaiIdentificationNo as string;
		payload.passport = patientBasicInfo.passportNo as string;
		payload.firstName_th = patientBasicInfo.firstName_th as string;
		payload.lastName_th = patientBasicInfo.lastName_th as string;
		payload.middleName_th = patientBasicInfo.middleName_th as string;
    payload.generalAppearance = patientBasicInfo.generalAppearance as string;
		payload.dob = patientBasicInfo.dateOfBirth && formatDate(patientBasicInfo.dateOfBirth as string);
		payload.dod = patientBasicInfo.dateOfDeath && formatDate(patientBasicInfo.dateOfDeath as string);
		if (patientBasicInfo.timeOfBirth) {
			payload.dobTime =
				parseDate(
					patientBasicInfo.timeOfBirth as string,
					[TIME_RESPONSE_FORMAT, TIME_PAYLOAD_FORMAT],
					TIME_PAYLOAD_FORMAT
				) || null;
		}
		if (patientBasicInfo.patientStatusValue === PatientStatusEnum.DECEASED && patientBasicInfo.timeOfDeath) {
			payload.dodTime =
				parseDate(
					patientBasicInfo.timeOfDeath as string,
					[TIME_RESPONSE_FORMAT, TIME_PAYLOAD_FORMAT],
					TIME_PAYLOAD_FORMAT
				) || null;
		}
		payload.isBirthdayUnknown = patientBasicInfo.isDOBUnknown as boolean;
		payload.gender = patientBasicInfo.sexId as number;
		payload.bloodGroup = patientBasicInfo?.bloodGroupId as number;
		payload.rhFactor = patientBasicInfo?.rhFactorId as number;
		payload.nationality = patientBasicInfo?.nationalityId as number;
		payload.ethnicity = patientBasicInfo.ethnicityId as number;
		payload.religion = patientBasicInfo.religionId as number;
		payload.maritalStatus = patientBasicInfo.maritalStatusId as number;
		payload.note = patientBasicInfo.registrationNote as string;
		payload.patientStatus = patientBasicInfo.patientStatusId as number;
		payload.patientStatusNote = patientBasicInfo?.deathNote as string;
		payload.patientStatusRecordedBy = patientBasicInfo.doctor as string;
		payload.isConcealPatient = patientBasicInfo.concealPatient as boolean;
		payload.occupation = patientBasicInfo.occupation as string;
		payload.employeeId = patientBasicInfo.employeeId as string;
    payload.employerInformation = patientBasicInfo.employerInformation as string;
    payload.typesOfEmployers = patientBasicInfo.typesOfEmployers as number ;
    payload.registeredUnit = patientBasicInfo.registeredUnit as string;
		payload.branchEmployee = patientBasicInfo.branchEmployee as string;
		payload.employeePosition = patientBasicInfo.employeePosition as string;
		payload.email = patientBasicInfo.personalEmail as string;
		payload.msoIdUlid = patientBasicInfo.msoIdUlid;
		payload.mobile = null;
		payload.mobileCountryCode = null;
		if (patientBasicInfo.personalMobileNumber?.phoneNumberWithCountryCode) {
			const phoneNumber = parsePhoneNumber(
				patientBasicInfo.personalMobileNumber.phoneNumberWithCountryCode
			) as PhoneNumber;
			if (phoneNumber) {
				payload.mobileCountryCode = `+${phoneNumber.countryCallingCode}`;
				payload.mobile = phoneNumber.nationalNumber;
			}
		}
		//change
		payload.addresses = {
			items: patientAddress?.length ? patientAddress.map(item => AddressPayload.mapFromFormModel(item)) : [],
			deletedItems: deletedPatientAddress
		};
		payload.patientRelations = {
			items: Array.isArray(patientRelation)
				? patientRelation.map(item => RelativeContactPersonPayload.mapFromFormModel(item))
				: [],
			deletedItems: deletedRelationId
		};
		payload.paymentData = {
			items: Array.isArray(medicalBenefitData)
				? medicalBenefitData.map((item, index) => PaymentTypePayload.mapForPayload(item, index + 1, false))
				: [],
			deletedItems: []
		};
		payload.patientDocuments = {
			items: Array.isArray(documentData) ? documentData.map(item => PatientDocumentPayload.mapForPayload(item)) : [],
			deletedItems: deletedDocumentId
		};

		payload.contactDetails = PatientContactDetailsPayload.mapFromFormModel(
			email,
			patientContactMobileNumbers,
			deleteMobileNumbers
		);
		return payload;
	}

	static mapFromViewModel(viewData: PatientViewModel, medicalBenefitData: PatientMedBenefitFormModel[], deletedMedicalBenefitData: string[]): PatientInfoPayload {
		const payload = new PatientInfoPayload();

		payload.profilePicDocId = viewData.profilePicDocIdUlid;
		payload.title = viewData.titleId;
		payload.firstName_th = viewData.firstName_th;
		payload.lastName_th = viewData.lastName_th;
		payload.middleName_th = viewData.middleName_th;
		payload.citizenId = viewData.citizenId;
		payload.nonThaiId = viewData.nonThaiId;
		payload.passport = viewData.passport;
		payload.firstName = viewData.firstName;
		payload.lastName = viewData.lastName;
		payload.middleName = viewData.middleName;
    payload.generalAppearance = viewData.generalAppearance;
		payload.dob = viewData.dob;
		payload.dod = viewData.dod;
		payload.isBirthdayUnknown = viewData.isBirthdayUnknown;
		payload.gender = viewData.genderId;
		payload.bloodGroup = viewData.bloodGroupId;
		payload.rhFactor = viewData.rhFactorId;
		payload.nationality = viewData.nationalityId;
		payload.ethnicity = viewData.ethnicityId;
		payload.religion = viewData.religionId;
		payload.maritalStatus = viewData.maritalStatusId;
		payload.note = viewData.note;
		payload.patientStatus = viewData.patientStatusId;
		payload.patientStatusNote = viewData.patientStatusNote;
		payload.patientStatusRecordedBy = viewData.doctorUlid;
		payload.isConcealPatient = viewData.isConcealPatient;
		payload.occupation = viewData.occupation;
		payload.employeeId = viewData.employeeId;
		payload.branchEmployee = viewData.branchEmployee;
		payload.employeePosition = viewData.employeePosition;
    payload.employerInformation = viewData.employerInformation;
    payload.typesOfEmployers = viewData.typesOfEmployers?.idInt;
    payload.registeredUnit = viewData.registeredUnit;
		payload.email = viewData.email;
		payload.mobileCountryCode = viewData.mobileCountryCode;
		payload.mobile = viewData.mobile;
		payload.msoIdUlid = viewData.msoIdUlid;
		if (viewData.dobTime) {
			payload.dobTime =
				parseDate(
					viewData.dobTime as string,
					[TIME_RESPONSE_FORMAT, TIME_PAYLOAD_FORMAT],
					TIME_PAYLOAD_FORMAT
				) || null;
		}
		if (viewData.patientStatus === PatientStatusEnum.DECEASED && viewData.deathTime) {
			payload.dodTime =
				parseDate(
					viewData.deathTime as string,
					[TIME_RESPONSE_FORMAT, TIME_PAYLOAD_FORMAT],
					TIME_PAYLOAD_FORMAT
				) || null;
		}

		payload.addresses = {
			items: viewData?.address?.map(item => AddressPayload.mapFromViewModel(item)) ?? [],
			deletedItems: []
		};

		payload.patientRelations = {
			items: viewData.relativeDetails?.map(item => RelativeContactPersonPayload.mapFromViewModel(item)) ?? [],
			deletedItems: []
		}

		payload.paymentData = {
			items: Array.isArray(medicalBenefitData)
				? medicalBenefitData.map((item, index) => PaymentTypePayload.mapForPayload(item, index + 1, false))
				: [],
			deletedItems: deletedMedicalBenefitData ?? []
		};

		payload.patientDocuments = {
			items: viewData.patientDocuments?.map(item => PatientDocumentPayload.mapFromViewModel(item)) ?? [],
			deletedItems: []
		}

		payload.contactDetails = PatientContactDetailsPayload.mapFromViewModel(
			viewData.contactDetails.email,
			viewData.contactDetails.contactNumbers,
			[]
		);

		return payload;
	}
}

export class PatientContactDetailsPayload {
	email: string;
	contactNumbers: IDeletableEntity<PatientContactNumbersPayload, string> | null;

	static mapFromFormModel(email: string, formData: PatientContactInfoMobileFormModel[], deleteMobileNumbers: string[]) {
		const payload = new PatientContactDetailsPayload();

		payload.email = email;
		payload.contactNumbers = {
			items: formData.map(data => PatientContactNumbersPayload.mapFromFormModel(data)),
			deletedItems: deleteMobileNumbers
		};

		return payload;
	}

	static mapFromViewModel(email: string, formData: PatientContactNumbersViewModel[], deleteMobileNumbers: string[]) {
		const payload = new PatientContactDetailsPayload();

		payload.email = email;
		payload.contactNumbers = {
			items: formData.map(data => PatientContactNumbersPayload.mapFromViewModel(data)),
			deletedItems: deleteMobileNumbers
		};

		return payload;
	}
}

export class PatientDocumentPayload {
	idUlid: string | null;
	title: string;
	patientDocumentDetailType: number;
	attachments: (string | null)[];

	static mapForPayload(documentData: PatientDocumentFormModel) {
		const payload = new PatientDocumentPayload();
		payload.idUlid = documentData.idUlid;
		payload.title = documentData.documentName as string;
		payload.patientDocumentDetailType = documentData.evidenceId as number;
		if (Array.isArray(documentData.documents)) {
			payload.attachments = documentData?.documents.map(data => data?.idUlid) || [];
		} else {
			payload.attachments = [(documentData?.documents as IAttachment)?.idUlid] || [];
		}

		return payload;
	}

	static mapFromViewModel(documentData: PatientDocumentViewModel) {
		const payload = new PatientDocumentPayload();
		payload.idUlid = documentData.idUlid;
		payload.title = documentData.documentName as string;
		payload.patientDocumentDetailType = documentData.evidenceId as number;
		if (Array.isArray(documentData.documents)) {
			payload.attachments = documentData?.documents.map(data => data?.idUlid) || [];
		} else {
			payload.attachments = [(documentData?.documents as IAttachment)?.idUlid] || [];
		}

		return payload;
	}
}

export class MergePatientPayload {
	patientIdUlid: string;
	patientId: string;
	title: number | null;
	firstName_th: string;
	lastName_th: string;
	middleName_th: string;
	firstName: string;
	lastName: string;
	middleName: string;
	dob: string;
	dobTime: string;
	gender: number | null;
	passport: string;
	citizenId: string;
	nonThaiId: string;
	changedKeys: string[];

	static mapForPayload(viewData: PatientViewModel) {
		const payload = new MergePatientPayload();
		payload.patientIdUlid = viewData?.idUlid;
		payload.patientId = viewData?.patientId;
		if (!isNullOrUndefined(viewData.title)) {
			payload.title = +viewData?.title;
		}
		payload.firstName_th = viewData?.firstName_th;
		payload.lastName_th = viewData?.lastName_th;
		payload.middleName_th = viewData?.middleName_th;
		payload.firstName = viewData?.firstName;
		payload.lastName = viewData?.lastName;
		payload.middleName = viewData?.middleName;
		payload.dob = viewData?.dob;
		payload.dobTime = viewData?.dobTime;
		payload.gender = viewData?.gender ? +viewData?.gender : null;
		payload.passport = viewData?.passport;
		payload.citizenId = viewData?.citizenId;
		payload.nonThaiId = viewData?.nonThaiId;
		payload.changedKeys = viewData?.changedKeys as string[];
		return payload;
	}

	static mapForSubPatients(viewData: PatientViewModel) {
		const payload = new MergePatientPayload();
		payload.patientIdUlid = viewData.idUlid;
		payload.changedKeys = viewData.changedKeys as string[];
		payload.patientId = viewData.patientId;

		return payload;
	}
}
