import { FormControl, FormGroup, Validators } from "@angular/forms";
import { EMAIL_PATTERN } from "@shared/constants/form-field";
import { MOBILE_NUMBER, NAME_REGEXP, NUMBER_WITHOUT_DECIMAL_REGEXP } from "@shared/constants/regexp";
import { getName } from "@shared/functions/translation.functions";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { AddressForm, AddressFormModel } from "@shared/models/forms/address.form";
import { ContactTypeForm, ContactTypeFormModel } from "@shared/models/forms/contact-type.form";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import {
	ContactPersonViewModel,
	RelativeContactPersonViewModel,
	StaffContactPersonViewModel
} from "@shared/models/view/contact-person.view";
import { PatientContactNumbersViewModel } from "@shared/models/view/patient.view";

interface IContactPersonForm {
	personDetailIdUlid: FormControl<string | null> | string | null;
	id: FormControl<string | null> | string | null;
	initial: FormControl<number | null> | number | null;
	initialValue: FormControl<string | null> | string | null;
	firstName: FormControl<string> | string;
	lastName: FormControl<string> | string;
	role: FormControl<string | null> | string | null;
	employeeId: FormControl<string | null> | string | null;
	email: FormControl<string | null> | string | null;
	phoneNumberCountryCode: FormControl<string | null> | string | null;
	phoneNumber: FormControl<string | null> | string | null;
	phoneNumberWithCountryCode: FormControl<string | null> | string | null;
	mobileNumberCountryCode: FormControl<string | null> | string | null;
	mobileNumber: FormControl<string | null> | string | null;
	mobileNumberWithCountryCode: FormControl<string | null> | string | null;
	socialMediaId: FormControl<string | null> | string | null;
	fax: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class ContactPersonForm implements IContactPersonForm {
	personDetailIdUlid = new FormControl<string | null>(null);
	id = new FormControl<string | null>(null);
	initial = new FormControl<number | null>(null, {
		validators: [],
		nonNullable: true
	});
	initialValue = new FormControl<string | null>(null);
	firstName = new FormControl<string>("", {
		validators: [],
		nonNullable: true
	});
	lastName = new FormControl<string>("", {
		validators: [],
		nonNullable: true
	});
	role = new FormControl<string | null>(null);
	employeeId = new FormControl<string | null>(null);
	email = new FormControl<string | null>(null, {
		validators: [Validators.pattern(EMAIL_PATTERN)],
		nonNullable: true
	});
	phoneNumber = new FormControl<string | null>(null);
	phoneNumberWithCountryCode = new FormControl<string | null>(null);
	phoneNumberCountryCode = new FormControl<string | null>(null);
	mobileNumber = new FormControl<string | null>(null);
	mobileNumberWithCountryCode = new FormControl<string | null>(null);
	mobileNumberCountryCode = new FormControl<string | null>(null);
	socialMediaId = new FormControl<string | null>(null);
	fax = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class ContactPersonFormModel extends ProgressStatus implements IContactPersonForm, IConcurrencyRequest {
	personDetailIdUlid: string | null;
	id: string | null;
	initial: number | null;
	initialValue: string | null;
	firstName: string;
	lastName: string;
	role: string | null;
	employeeId: string | null;
	email: string | null;
	phoneNumberCountryCode: string | null;
	phoneNumber: string | null;
	phoneNumberWithCountryCode: string | null;
	mobileNumberCountryCode: string | null;
	mobileNumber: string | null;
	mobileNumberWithCountryCode: string | null;
	socialMediaId: string | null;
	fax: string | null;
	recordVersion: number | undefined;

	get contactPersonName(): string {
		return getName(this.initialValue || "", this.firstName, this.lastName);
	}

	static mapFromViewModel(viewData: ContactPersonViewModel): ContactPersonFormModel {
		const formData = new ContactPersonFormModel();
		formData.personDetailIdUlid = viewData.personDetailIdUlid;
		formData.id = viewData.id;
		formData.initial = viewData.initialId;
		formData.initialValue = viewData.initialValue;
		formData.firstName = viewData.firstName;
		formData.lastName = viewData.lastName;
		formData.role = viewData.role;
		formData.employeeId = viewData.employeeId;
		formData.email = viewData.email;
		formData.socialMediaId = viewData.socialMediaId;
		formData.fax = viewData.fax;
		formData.phoneNumber = viewData.phoneNumber;
		formData.phoneNumberCountryCode = viewData.phoneNumberCountryCode;
		formData.phoneNumberWithCountryCode = viewData.phoneNumberWithCountryCode;
		formData.mobileNumber = viewData.mobileNumber;
		formData.mobileNumberCountryCode = viewData.mobileNumberCountryCode;
		formData.mobileNumberWithCountryCode = viewData.mobileNumberWithCountryCode;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}

interface IStaffContactPersonForm {
	id: FormControl<string | null> | string | null;
	email: FormControl<string | null> | string | null;
	contactNumber: FormGroup<ContactTypeForm> | ContactTypeFormModel;
	deletedPhoneNumbers: FormControl<Array<number> | null> | Array<number> | null;
	personalSocialMedia: FormGroup<ContactTypeForm> | ContactTypeFormModel;
	deletedSocialMedia: FormControl<Array<number> | null> | Array<number> | null;
	recordVersion?: FormControl<number | null> | number;
}

export class StaffContactPersonForm implements IStaffContactPersonForm {
	id = new FormControl<string | null>(null);
	email = new FormControl<string | null>(null, { validators: [Validators.pattern(EMAIL_PATTERN)], nonNullable: true });
	contactNumber = new FormGroup<ContactTypeForm>(new ContactTypeForm());
	deletedPhoneNumbers = new FormControl<Array<number>>([]);
	personalSocialMedia = new FormGroup<ContactTypeForm>(new ContactTypeForm());
	deletedSocialMedia = new FormControl<Array<number>>([]);
	recordVersion = new FormControl<number | null>(null);
}

export class StaffContactPersonFormModel
	extends ProgressStatus
	implements IStaffContactPersonForm, IConcurrencyRequest
{
	id: string | null;
	email: string | null;
	contactNumber: ContactTypeFormModel;
	deletedPhoneNumbers: number[];
	personalSocialMedia: ContactTypeFormModel;
	deletedSocialMedia: number[];
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: StaffContactPersonViewModel): StaffContactPersonFormModel {
		const formData = new StaffContactPersonFormModel();
		formData.id = viewData.id;
		formData.email = viewData.email;
		formData.deletedPhoneNumbers = [];
		formData.deletedSocialMedia = [];
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}

interface IRelativeContactPersonForm {
	idInt: FormControl<number | null> | number | null;
	name: FormControl<string> | string;
	relatedPersonIdUlid: FormControl<string | null> | string | null;
	relationId: FormControl<number | null> | number | null;
	phoneType: FormControl<number | null> | number | null;
	contactType: FormControl<number | null> | number | null;
	relation: FormControl<string | null> | string | null;
	phoneNumberWithCountryCode: FormControl<string | null> | string | null;
	phoneNumber: FormControl<string | null> | string | null;
	phoneNumberCountryCode: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
}

export class RelativeContactPersonForm implements IRelativeContactPersonForm {
	idInt = new FormControl<number | null>(null);
	relatedPersonIdUlid = new FormControl<string | null>(null);
	name = new FormControl<string>("", {
		nonNullable: true
	});
	relationId = new FormControl<number | null>(null, {
		nonNullable: true
	});
	relation = new FormControl<string | null>(null);
	phoneNumber = new FormControl<string | null>(null);
	phoneNumberWithCountryCode = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	phoneType = new FormControl<number | null>(null);
	contactType = new FormControl<number | null>(null);
	phoneNumberCountryCode = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(null);
}

export class RelativeContactPersonFormModel implements IRelativeContactPersonForm, IPatientKinContactForm {
	relatedPersonIdUlid: string | null;
	idInt: number;
	name: string;
	relationId: number;
	relationUlid: string;
	relation: string | null;
	phoneNumberWithCountryCode: string | null;
	phoneNumber: string | null;
	deletedPhoneIds: Array<number>;
	phoneNumberCountryCode: string | null;
	phoneType: number;
	contactType: number;
	recordVersion?: number;

	initialsId: number | null;
	initialsIdTh: number | null;
	initialValue: string | null;
	initialValue_th: string | null;
	firstName: string | null;
	citizenCardNo: string | null;
	middleName: string | null;
	lastName: string | null;
	firstName_th: string | null;
	middleName_th: string | null;
	lastName_th: string | null;
	fullName: string | null;
	fullName_th: string | null;
	personalMobileNumber: ContactTypeFormModel;
	note: string | null;
	isPrimaryRelation: boolean | null;
	address?: AddressFormModel;

	static mapFromViewModel(viewData: RelativeContactPersonViewModel): RelativeContactPersonFormModel {
		const formData = new RelativeContactPersonFormModel();
		formData.relatedPersonIdUlid = viewData.relatedPersonIdUlid;
		formData.idInt = viewData.idInt;
		formData.name = viewData.name;
		formData.firstName = viewData.firstName;
		formData.lastName = viewData.lastName;
		formData.middleName = viewData.middleName;
		formData.firstName_th = viewData.firstName_th;
		formData.lastName_th = viewData.lastName_th;
		formData.middleName_th = viewData.middleName_th;
		formData.initialsId = viewData.titleId;
		formData.initialsIdTh = viewData.titleId;
		formData.citizenCardNo = viewData.citizenId;
		formData.initialValue = viewData.title;
		formData.initialValue_th = viewData.title_th;
		formData.fullName = viewData.fullName;
		formData.fullName_th = viewData.fullName_th;
		formData.relationId = viewData.relationId;
		formData.relationUlid = viewData.relatedPersonIdUlid;
		formData.relation = viewData.relatedPersonOtherLabel;
		formData.phoneNumberWithCountryCode = viewData.phoneWithCountryCode;
		formData.phoneNumberCountryCode = viewData.mobileCountryCode;
		if (viewData.phoneNumbers?.length) {
			formData.phoneType = viewData.phoneNumbers[0].phoneType.idInt;
			formData.contactType = viewData.phoneNumbers[0].contactType.idInt;
		}
		formData.phoneNumber = viewData.mobile;
		formData.note = viewData.note;
		formData.isPrimaryRelation = viewData.isPrimaryRelation;
		formData.recordVersion = viewData.recordVersion;
		formData.address = viewData.address && AddressFormModel.mapFromViewModel(viewData.address);
		return formData;
	}
}

interface IPatientKinContactForm {
	initialsId: FormControl<number | null> | number | null;
	initialsIdTh: FormControl<number | null> | number | null;
	firstName: FormControl<string | null> | string | null;
	middleName: FormControl<string | null> | string | null;
	lastName: FormControl<string | null> | string | null;
	firstName_th: FormControl<string | null> | string | null;
	middleName_th: FormControl<string | null> | string | null;
	lastName_th: FormControl<string | null> | string | null;
	citizenCardNo: FormControl<string | null> | string | null;
	personalMobileNumber: FormGroup<ContactTypeForm> | ContactTypeFormModel;
	relationId: FormControl<number | null> | number | null;
	relationUlid: FormControl<string | null> | string | null;
	relation: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	isPrimaryRelation: FormControl<boolean | null> | boolean | null;
	address?: FormGroup<AddressForm | null> | AddressFormModel | null;
}

export class PatientKinContactForm implements IPatientKinContactForm {
	initialsId = new FormControl<number | null>(null);
	initialValue = new FormControl<string | null>(null);
	firstName = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(NAME_REGEXP)]
	});
	middleName = new FormControl<string | null>(null, { validators: [Validators.pattern(NAME_REGEXP)] });
	lastName = new FormControl<string | null>(null, {
		validators: [Validators.pattern(NAME_REGEXP)]
	});
	citizenCardNo = new FormControl<string | null>(null, {
		validators: [Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP), Validators.minLength(13)]
	});
	initialsIdTh = new FormControl<number | null>(null);
	initialValueTh = new FormControl<string | null>(null);
	firstName_th = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(NAME_REGEXP)]
	});
	middleName_th = new FormControl<string | null>(null, { validators: [Validators.pattern(NAME_REGEXP)] });
	lastName_th = new FormControl<string | null>(null, {
		validators: [Validators.pattern(NAME_REGEXP)]
	});
	personalMobileNumber = new FormGroup<ContactTypeForm>(new ContactTypeForm());
	relationId = new FormControl<number | null>(null);
	relationUlid = new FormControl<string | null>(null);
	relation = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	isPrimaryRelation = new FormControl<boolean | null>(false);
	address? = new FormGroup<AddressForm | null>(new AddressForm());
}

export class PatientKinContactFormModel implements IPatientKinContactForm {
	initialsId: number | null;
	firstName: string | null;
	middleName: string | null;
	lastName: string | null;
	initialsIdTh: number | null;
	firstName_th: string | null;
	middleName_th: string | null;
	citizenCardNo: string | null;
	lastName_th: string | null;
	personalMobileNumber: ContactTypeFormModel;
	relationId: number | null;
	relationUlid: string | null;
	relation: string | null;
	note: string | null;
	isPrimaryRelation: boolean | null;
	address?: AddressFormModel;
}

interface IPatientContactInfoMobileForm {
	idInt: FormControl<string | null> | string | null;
	id?: FormControl<number | null> | number | null;
	phoneType: FormControl<number | null> | number | null;
	contactType: FormControl<number | null> | number | null;
	phoneTypeLabel: FormControl<string | null> | string | null;
	countryCode: FormControl<string | null> | string | null;
	phoneWithCountryCode: FormControl<string | null> | string | null;
	phoneNumber: FormControl<string | null> | string | null;
	isPriorityContact: FormControl<boolean | null> | boolean | null;
	phoneNumberExtension: FormControl<string | null> | string | null;
}

export class PatientContactInfoMobileForm implements IPatientContactInfoMobileForm {
	idInt = new FormControl<string | null>(null);
	id? = new FormControl<number | null>(null);
	phoneType = new FormControl<number | null>(null);
	contactType = new FormControl<number | null>(null);
	phoneTypeLabel = new FormControl<string | null>(null);
	countryCode = new FormControl<string | null>(null);
	phoneNumber = new FormControl<string | null>(null);
	phoneWithCountryCode = new FormControl<string | null>(null);
	phoneNumberExtension = new FormControl<string | null>(null, [Validators.pattern(MOBILE_NUMBER)]);
	isPriorityContact = new FormControl<boolean | null>(false);
}

export class PatientContactInfoMobileFormModel implements IPatientContactInfoMobileForm {
	idInt: string | null;
	id?: number | null;
	phoneType: number | null;
	contactType: number | null;
	phoneTypeLabel: string | null;
	countryCode: string | null;
	phoneNumber: string | null;
	phoneWithCountryCode: string | null;
	phoneNumberExtension: string | null;
	isPriorityContact: boolean | null;

	static mapFromViewModel(viewData: PatientContactNumbersViewModel): PatientContactInfoMobileFormModel {
		const formData = new PatientContactInfoMobileFormModel();

		formData.idInt = viewData.idInt as unknown as string;
		formData.id = viewData.id;
		formData.phoneType = viewData.phoneType?.idInt ?? viewData?.phoneType?.id;
		formData.contactType = viewData.contactType?.idInt;
		formData.phoneTypeLabel = viewData.phoneType?.label ?? viewData?.phoneType?.name;
		formData.countryCode = viewData.countryCode;
		formData.phoneNumber = viewData.phoneNumber;
		formData.phoneWithCountryCode = viewData.phoneWithCountryCode;
		formData.phoneNumberExtension = viewData.phoneExtension;
		formData.isPriorityContact = viewData.isPriorityContact;

		return formData;
	}
}
