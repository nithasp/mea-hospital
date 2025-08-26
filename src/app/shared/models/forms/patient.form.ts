import { isArray } from "lodash";

import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { EMAIL_PATTERN } from "@shared/constants/form-field";
import {
	ALPHA_NUMERIC_REGEXP,
	NAME_REGEXP,
	NUMBER_REGEXP,
	NUMBER_WITHOUT_DECIMAL_REGEXP
} from "@shared/constants/regexp";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { concatDateTime, formatDateTime, getCurrentDateTime, isBefore } from "@shared/functions/date.functions";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { ContactTypeForm, ContactTypeFormModel } from "@shared/models/forms/contact-type.form";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import {
	CardDetailViewModel,
	PatientDocumentViewModel,
	PatientMedBenefitCompanyContractViewModel,
	PatientMedBenefitGovermentViewModel,
	PatientMedBenefitInsuranceViewModel,
	PatientMedBenefitViewModel,
	PatientViewModel,
	SelfPayModesViewModel
} from "@shared/models/view/patient.view";
import { cardExpiryRangeValidator, cardNumberLengthCheck } from "@shared/validators/range-validator";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { MEAPerson } from "@shared/services/local-services/http/mea.service";
import moment from "moment";

export interface IMassPatientList {
	patientIdUlid: FormControl<string | null>;
	initial: FormControl<number | null>;
	firstName: FormControl<string | null>;
	lastName: FormControl<string | null>;
	severity: FormControl<number | null>;
	severityValue: FormControl<string>;
	severityIcon: FormControl<string>;
	severityColor: FormControl<Status>;
	status: FormControl<string | null>;
}

export class MassAddListForm extends ProgressStatus implements IMassPatientList {
	patientIdUlid = new FormControl<string | null>(null);
	initial = new FormControl<number | null>(null);
	lastName = new FormControl<string | null>("", {
		validators: [Validators.pattern(NAME_REGEXP)]
	});
	firstName = new FormControl<string | null>("", {
		validators: [Validators.required, Validators.pattern(NAME_REGEXP)]
	});
	severity = new FormControl<number | null>(null);
	severityValue = new FormControl<string>("", { nonNullable: true });
	severityIcon = new FormControl<string>("", { nonNullable: true });
	severityColor = new FormControl<Status>("active", { nonNullable: true });
	status = new FormControl<string | null>("");
}

interface IPatientForm {
	logoPath: FormControl<string | null> | string | null;
	logoDocIdUlid: FormControl<IAttachment | null> | IAttachment | null;
	concealPatient: FormControl<boolean | null> | boolean | null;
	initialsId: FormControl<number | null> | number | null;
	firstName: FormControl<string | null> | string | null;
	middleName: FormControl<string | null> | string | null;
	lastName: FormControl<string | null> | string | null;
	initialsThaiId: FormControl<number | null> | number | null;
	initialLabel: FormControl<string | null> | string | null;
	firstName_th: FormControl<string | null> | string | null;
	middleName_th: FormControl<string | null> | string | null;
	lastName_th: FormControl<string | null> | string | null;
  generalAppearance: FormControl<string | null> | string | null;
	isEnglishPrimaryLang: FormControl<boolean | null> | boolean | null;
	citizenCardNo: FormControl<string | null> | string | null;
	passportNo: FormControl<string | null> | string | null;
	nonThaiIdentificationNo: FormControl<string | null> | string | null;
	sexId: FormControl<number | null> | number | null;
	dateOfBirth: FormControl<string | null> | string | null;
	isDOBUnknown: FormControl<boolean | null> | boolean | null;
	age: FormControl<string | null> | string | null;
	ageInYears: FormControl<number | null> | number | null;
	timeOfBirth: FormControl<string | null> | string | null;
	bloodGroupId: FormControl<number | null> | number | null;
	maritalStatusId: FormControl<number | null> | number | null;
	ethnicityId: FormControl<number | null> | number | null;
	nationalityId: FormControl<number | null> | number | null;
	nationalityValue: FormControl<string | null> | string | null;
	religionId: FormControl<number | null> | number | null;
	occupation: FormControl<string | null> | string | null;
	employeeId: FormControl<string | null> | string | null;
  employerInformation: FormControl<string | null> | string | null;
  typesOfEmployers: FormControl<number | null> | number | null;
  registeredUnit: FormControl<string | null> | string | null;
	branchEmployee: FormControl<string | null> | string | null;
	employeePosition: FormControl<string | null> | string | null;
	personalEmail: FormControl<string | null> | string | null;
	personalMobileNumber: FormGroup<ContactTypeForm> | ContactTypeFormModel;
	registrationNote: FormControl<string | null> | string | null;
	patientStatusId: FormControl<number | null> | number | null;
	patientStatusValue: FormControl<string | null> | string | null;
	dateOfDeath: FormControl<string | null> | string | null;
	timeOfDeath: FormControl<string | null> | string | null;
	doctor: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	deathNote: FormControl<string | null> | string | null;
	msoIdUlid: FormControl<string | null> | string | null;
}

export class PatientForm implements IPatientForm {
	logoPath = new FormControl<string | null>(null);
	logoDocIdUlid = new FormControl<IAttachment | null>(null);
	concealPatient = new FormControl<boolean>(false);
	initialsId = new FormControl<number | null>(null);
	firstName = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(NAME_REGEXP)]
	});
	middleName = new FormControl<string | null>(null, { validators: [Validators.pattern(NAME_REGEXP)] });
	lastName = new FormControl<string | null>(null, {
		validators: [Validators.pattern(NAME_REGEXP)]
	});
	initialsThaiId = new FormControl<number | null>(null);
	initialLabel = new FormControl<string | null>(null);
	firstName_th = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(NAME_REGEXP)]
	});
	middleName_th = new FormControl<string | null>(null, { validators: [Validators.pattern(NAME_REGEXP)] });
	lastName_th = new FormControl<string | null>(null, {
		validators: [Validators.pattern(NAME_REGEXP)]
	});
  generalAppearance = new FormControl<string | null>(null);
	isEnglishPrimaryLang = new FormControl<boolean>(true);
	citizenCardNo = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP), Validators.minLength(13)]
	});
	passportNo = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(ALPHA_NUMERIC_REGEXP)]
	});
	nonThaiIdentificationNo = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.maxLength(30)]
	});
	sexId = new FormControl<number | null>(null, Validators.required);
	dateOfBirth = new FormControl<string | null>(null);
	isDOBUnknown = new FormControl<boolean | null>(false);
	age = new FormControl<string | null>(null);
	ageInYears = new FormControl<number | null>(null);
	timeOfBirth = new FormControl<string | null>(null);
	bloodGroupId = new FormControl<number | null>(null);
	rhFactorId = new FormControl<number | null>(null);
	maritalStatusId = new FormControl<number | null>(null);
	ethnicityId = new FormControl<number | null>(null);
  nationalityId = new FormControl<number | null>(null);
	nationalityValue = new FormControl<string | null>(null);
	religionId = new FormControl<number | null>(null);
	occupation = new FormControl<string | null>(null);
	employeeId = new FormControl<string | null>(null);
  employerInformation = new FormControl<string | null>(null);
  typesOfEmployers = new FormControl<number | null>(null);
  registeredUnit = new FormControl<string | null>(null);
	branchEmployee = new FormControl<string | null>(null);
	employeePosition = new FormControl<string | null>(null);
	personalEmail = new FormControl<string | null>(null, [Validators.email, Validators.pattern(EMAIL_PATTERN)]);
	personalMobileNumber = new FormGroup<ContactTypeForm>(new ContactTypeForm());
	registrationNote = new FormControl<string | null>(null);
	patientStatusId = new FormControl<number | null>(null);
	patientStatusValue = new FormControl<string | null>(null);
	dateOfDeath = new FormControl<string | null>(null);
	timeOfDeath = new FormControl<string | null>(null);
	doctor = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	deathNote = new FormControl<string | null>(null);
	msoIdUlid = new FormControl<string | null>(null);
	gender =  new FormControl<string | null>(null);
}

export class PatientFormModel implements IPatientForm {
	logoPath: string | null;
	logoDocIdUlid: IAttachment | null;
	concealPatient: boolean | null;
	initialsId: number | null;
	firstName: string | null;
	middleName: string | null;
	lastName: string | null;
	initialsThaiId: number | null;
	initialLabel: string | null;
	firstName_th: string | null;
	middleName_th: string | null;
	lastName_th: string | null;
  generalAppearance: string | null;
	isEnglishPrimaryLang: boolean | null;
	citizenCardNo: string | null;
	passportNo: string | null;
	nonThaiIdentificationNo: string | null;
	sexId: number | null;
	dateOfBirth: string | null;
	isDOBUnknown: boolean | null;
	age: string | null;
	ageInYears: number | null;
	timeOfBirth: string | null;
	bloodGroupId: number | null;
	rhFactorId: number | null;
	maritalStatusId: number | null;
	ethnicityId: number | null;
	nationalityId: number | null;
	nationalityValue: string | null;
	religionId: number | null;
	occupation: string | null;
	employeeId: string | null;
	branchEmployee: string | null;
	employeePosition: string | null;
  employerInformation: string | null;
  typesOfEmployers: number | null;
  registeredUnit:string | null;
	personalEmail: string | null;
	personalMobileNumber: ContactTypeFormModel;
	registrationNote: string | null;
	patientStatusId: number | null;
	patientStatusValue: string | null;
	dateOfDeath: string | null;
	timeOfDeath: string | null;
	doctor: string | null;
	note: string | null;
	deathNote: string | null;
	msoIdUlid: string;
	gender: string

	static mapFromViewModel(viewData: PatientViewModel) {
		const formData = new PatientFormModel();
		formData.logoPath = viewData?.avatarSrc;
		if (viewData?.profilePicDocIdUlid) {
			formData.logoDocIdUlid = {
				idUlid: viewData?.profilePicDocIdUlid,
				path: viewData?.avatarSrc
			} as IAttachment;
		}
		formData.concealPatient = viewData?.isConcealPatient;
		formData.initialsId = viewData?.personTitle?.idInt;
		formData.initialLabel = viewData.personTitle?.label;
		formData.firstName = viewData?.firstName;
		formData.middleName = viewData?.middleName;
		formData.lastName = viewData?.lastName;
		formData.initialsThaiId = viewData?.personTitle?.idInt;
		formData.firstName_th = viewData?.firstName_th;
		formData.middleName_th = viewData?.middleName_th;
		formData.lastName_th = viewData?.lastName_th;
    formData.generalAppearance = viewData?.generalAppearance;
		formData.isEnglishPrimaryLang = viewData?.isEnglishPrimaryLang;
		formData.citizenCardNo = viewData?.citizenId;
		formData.passportNo = viewData?.passport;
		formData.nonThaiIdentificationNo = viewData?.nonThaiId;
		formData.sexId = viewData?.genderId;
		formData.dateOfBirth = viewData?.dob;
		formData.isDOBUnknown = viewData?.isBirthdayUnknown;
		formData.timeOfBirth = viewData?.dobTime
			? formatDateTime(
				concatDateTime((viewData?.dob as string) || getCurrentDateTime(), viewData?.dobTime as string),
				"HH:mm"
			)
			: "";
		formData.bloodGroupId = viewData?.bloodGroupId;
		formData.rhFactorId = viewData?.rhFactorId;
		formData.maritalStatusId = viewData?.maritalStatusId;
		formData.ethnicityId = viewData?.ethnicityId;
		formData.nationalityId = viewData?.nationalityId;
		formData.nationalityValue = viewData?.nationalityValue;
		formData.personalEmail = viewData?.email;
		formData.religionId = viewData?.religionId;
		formData.occupation = viewData?.occupation;
		formData.employeeId = viewData?.employeeId;
    formData.employerInformation = viewData?.employerInformation;
    formData.typesOfEmployers = viewData?.typesOfEmployers?.idInt;
    formData.registeredUnit = viewData?.registeredUnit;
		formData.branchEmployee = viewData?.branchEmployee;
		formData.employeePosition = viewData?.employeePosition;
		formData.registrationNote = viewData?.registrationNote;
		formData.patientStatusId = viewData?.patientStatusId;
		formData.patientStatusValue = viewData?.patientStatus;
		formData.dateOfDeath = viewData?.dod;
		formData.timeOfDeath = viewData?.deathTime;
		formData.doctor = viewData?.doctorUlid;
		formData.note = viewData?.note;
		formData.deathNote = viewData?.patientStatusNote;
		formData.personalMobileNumber = new ContactTypeFormModel();
		formData.personalMobileNumber.phoneNumberWithCountryCode = viewData?.phoneNumberWithCountryCode;
		formData.personalMobileNumber.phoneNumberCountryCode = viewData?.mobileCountryCode;
		formData.personalMobileNumber.phoneNumber = viewData?.mobile;
		formData.msoIdUlid = viewData.msoIdUlid;
		formData.gender =viewData?.gender
		return formData;
	}


	static mapFromPerson(data: MEAPerson): PatientFormModel {
		console.log("mea data", data);
		const formData = new PatientFormModel();
		formData.firstName_th = data.first_name;
		formData.lastName_th = data.last_name;
		formData.initialsThaiId = data.title; // Example mapping
		formData.sexId = data.gender;
		formData.maritalStatusId = data.marital_status;

		// Mapping additional fields
		formData.dateOfBirth = moment(data.birth_date, "YYYYMMDD").isValid() ? moment(data.birth_date, "YYYYMMDD").format() : null; // Format as needed
		if (!formData.dateOfBirth) {
			formData.isDOBUnknown = true;
		}
		formData.nationalityId = data.nationality;
		formData.ethnicityId = data.ethnicity || null;
		formData.religionId = data.religion || null;
		formData.employeeId = data.employee_id;

		return formData;
	}
}

interface IPatientMedBenefitInsuranceForm {
	insuranceCompanyId: FormControl<string | null> | string | null;
	insuranceCompanyName: FormControl<string | null> | string | null;
	// contractId: FormControl<string | null> | string | null;
	// contractName: FormControl<string | null> | string | null;
	planId: FormControl<string | null> | string | null;
	planName: FormControl<string | null> | string | null;
	validityStartDate: FormControl<string | null> | string | null;
	validityEndDate: FormControl<string | null> | string | null;
	coverageAmount: FormControl<number | null> | number | null;
}

export class PatientMedBenefitInsuranceForm implements IPatientMedBenefitInsuranceForm {
	insuranceCompanyId = new FormControl<string | null>(null, { validators: [Validators.required] });
	insuranceCompanyName = new FormControl<string | null>(null);
	// contractId = new FormControl<string | null>(null, { validators: [Validators.required] });
	// contractName = new FormControl<string | null>(null);
	planId = new FormControl<string | null>(null, { validators: [Validators.required] });
	planName = new FormControl<string | null>(null);
	validityStartDate = new FormControl<string | null>(null, { validators: [Validators.required] });
	coverageAmount = new FormControl<number | null>(null, { validators: [Validators.pattern(NUMBER_REGEXP)] });
	validityEndDate = new FormControl<string | null>(null, { validators: [Validators.required] });
}

export class PatientMedBenefitInsuranceFormModel implements IPatientMedBenefitInsuranceForm {
	insuranceCompanyId: string | null;
	insuranceCompanyName: string | null;
	// contractId: string | null;
	// contractName: string | null;
	planId: string | null;
	planName: string | null;
	validityStartDate: string | null;
	validityEndDate: string | null;
	coverageAmount: number | null;
	patientPaymentMethodIdUlid: string | null;

	static mapFromViewModel(viewData: PatientMedBenefitInsuranceViewModel, coverageAmount: number) {
		const formData = new PatientMedBenefitInsuranceFormModel();
		formData.insuranceCompanyId = viewData.insuranceCompanyId;
		formData.insuranceCompanyName = viewData.insuranceCompanyName;
		// formData.contractId = viewData.contractId;
		// formData.contractName = viewData.contractName;
		formData.planId = viewData.planId;
		formData.planName = viewData.planName;
		formData.validityStartDate = viewData.validityStartDate as string;
		formData.validityEndDate = viewData.validityEndDate as string;
		formData.coverageAmount = coverageAmount;
		formData.patientPaymentMethodIdUlid = viewData.patientPaymentMethodIdUlid as string;

		return formData;
	}
}

interface IPatientMedBenefitGovermentForm {
	governmentId: FormControl<string | null> | string | null;
	governmentName: FormControl<string | null> | string | null;
	planId: FormControl<string | null> | string | null;
	planName: FormControl<string | null> | string | null;
}

export class PatientMedBenefitGovermentForm implements IPatientMedBenefitGovermentForm {
	governmentId = new FormControl<string | null>(null, { validators: [Validators.required] });
	governmentName = new FormControl<string | null>(null);
	planId = new FormControl<string | null>(null, { validators: [Validators.required] });
	planName = new FormControl<string | null>(null);
}

export class PatientMedBenefitGovermentFormModel implements IPatientMedBenefitGovermentForm {
	governmentId: string | null;
	governmentName: string | null;
	planId: string | null;
	planName: string | null;
	patientPaymentMethodIdUlid: string | null;
	//validityEndDate: string | null; //err -add
	payerTypeLink: string | null;

	static mapFromViewModel(viewData: PatientMedBenefitGovermentViewModel) {
		const formData = new PatientMedBenefitGovermentFormModel();
		formData.governmentId = viewData.governmentId;
		formData.governmentName = viewData.governmentName;
		formData.planId = viewData.planId;
		formData.planName = viewData.planName;
		formData.patientPaymentMethodIdUlid = viewData.patientPaymentMethodIdUlid as string;
		formData.payerTypeLink = viewData.payerTypeLink;

		return formData;
	}
}

interface IPatientMedBenefitCompanyContractForm {
	companyId: FormControl<string | null> | string | null;
	companyName: FormControl<string | null> | string | null;
	coverageAmount: FormControl<number | null> | number | null;
	employeeId: FormControl<string | null> | string | null;
}

export class PatientMedBenefitCompanyContractForm implements IPatientMedBenefitCompanyContractForm {
	companyId = new FormControl<string | null>(null, { validators: [Validators.required] });
	companyPlanId = new FormControl<string | null>(null, { validators: [Validators.required] });
	companyName = new FormControl<string | null>(null);
	companyPlanName = new FormControl<string | null>(null);
	coverageAmount = new FormControl<number | null>(null, { validators: [Validators.pattern(NUMBER_REGEXP)] });
	employeeId = new FormControl<string | null>(null);
	validityStartDate = new FormControl<string | null>(null, { validators: [Validators.required] });
	validityEndDate = new FormControl<string | null>(null, { validators: [Validators.required] });
}

export class PatientMedBenefitCompanyContractFormModel implements IPatientMedBenefitCompanyContractForm {
	companyId: string | null;
	companyPlanId: string | null;
	companyPlanName: string | null;
	companyName: string | null;
	coverageAmount: number | null;
	employeeId: string | null;
	validityStartDate: string | null;
	validityEndDate: string | null;
	patientPaymentMethodIdUlid: string | null;

	static mapFromViewModel(
		viewData: PatientMedBenefitCompanyContractViewModel,
		coverageAmount: number
	): PatientMedBenefitCompanyContractFormModel {
		const formData = new PatientMedBenefitCompanyContractFormModel();
		formData.companyId = viewData.companyId;
		formData.companyPlanId = viewData.companyPlanId;
		formData.companyName = viewData.companyName;
		formData.companyPlanName = viewData.companyPlanName;
		formData.employeeId = viewData.employeeId as string;
		formData.validityStartDate = viewData.validityStartDate;
		formData.validityEndDate = viewData.validityEndDate;
		formData.coverageAmount = coverageAmount;
		formData.patientPaymentMethodIdUlid = viewData.patientPaymentMethodIdUlid;
		return formData;
	}
}

interface IPatientMedBenefitForm {
	paymentTypeId: FormControl<number | null> | number | null;
	paymentTypeValue: FormControl<string | null> | string | null;
	paymentTypeExpireMessage: FormControl<string | null> | string | null;
	orgPaymentMethodIdUlid: FormControl<string | null> | string | null;
	idUlid: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	document: FormControl<Array<IAttachment> | null> | Array<IAttachment> | null;
	deletedDocument: FormControl<Array<string> | null> | Array<string> | null;
	addedDocument: FormControl<Array<string> | null> | Array<string> | null;
	paymentTypeFormGroup:
		| FormGroup<PatientMedBenefitInsuranceForm>
		| FormGroup<PatientMedBenefitCompanyContractForm>
		| PatientMedBenefitInsuranceFormModel
		| PatientMedBenefitCompanyContractFormModel
		| PatientMedBenefitGovermentFormModel
		| any;
	selfPaymentModes?: FormArray<FormGroup<SelfPayPaymentModeForm>> | SelfPayPaymentModeFormModel[];
	images: FormControl<Array<SwiperItemViewModel> | null> | Array<SwiperItemViewModel> | null;
	isHidden: FormControl<boolean | null> | boolean | null;
	isSelectedForVisit: FormControl<boolean | null> | boolean | null;
	isActive: FormControl<boolean | null> | boolean | null;
	patientIdUlid: FormControl<string | null> | string | null;
}

export class PatientMedBenefitForm implements IPatientMedBenefitForm {
	paymentTypeId = new FormControl<number | null>(null, { nonNullable: true });
	paymentTypeValue = new FormControl<string | null>(null);
	paymentTypeExpireMessage = new FormControl<string>("", { nonNullable: true });
	orgPaymentMethodIdUlid = new FormControl<string | null>(null);
	idUlid = new FormControl<string | null>(null);
	/* need to set any type because we need to set PatientMedBenefitInsuranceForm OR PatientMedBenefitCompanyContractForm OR PatientMedBenefitEmployerPayForm on user selection */
	paymentTypeFormGroup = new FormGroup<any>({});
	selfPaymentModes = new FormArray<FormGroup<SelfPayPaymentModeForm>>([]);
	note = new FormControl<string | null>(null);
	document = new FormControl<Array<IAttachment>>([], {
		nonNullable: true
	});
	deletedDocument = new FormControl<Array<string> | null>([]);
	addedDocument = new FormControl<Array<string> | null>([]);
	isSelectedForVisit = new FormControl<boolean | null>(null);
	isActive = new FormControl<boolean | null>(null);
	images = new FormControl<Array<SwiperItemViewModel> | null>([]);
	isHidden = new FormControl<boolean | null>(false);
	patientIdUlid = new FormControl<string | null>(null);
}

export class PatientMedBenefitFormModel extends ProgressStatus implements IPatientMedBenefitForm {
	idUlid: string;
	paymentTypeId: number | null;
	paymentTypeValue: string | null;
	paymentTypeExpireMessage: string;
	parentPpmIdUlid: string | null;
	orgPaymentMethodIdUlid: string | null;
	paymentTypeFormGroup: PatientMedBenefitInsuranceFormModel | PatientMedBenefitCompanyContractFormModel | any;
	selfPaymentModes?: SelfPayPaymentModeFormModel[];
	note: string | null;
	patientPaymentMethodIdUlid: string | null;
	title: string;
	isSelectedForVisit: boolean;
	isActive: boolean | null;
	document: Array<IAttachment>;
	addedDocument: Array<string>;
	deletedDocument: Array<string>;
	images: Array<SwiperItemViewModel> | null;
	isHidden: boolean | null;
	mainEditIndex: number;
	patientIdUlid: string | null;
	payerTypeLink: string | null;

	static mapFromViewModel(viewData: PatientMedBenefitViewModel) {
		const formData = new PatientMedBenefitFormModel();
		formData.idUlid = viewData.idUlid as string;
		formData.orgPaymentMethodIdUlid = viewData.orgPaymentMethodIdUlid;
		formData.parentPpmIdUlid = viewData.parentPpmIdUlid;
		formData.isHidden = Boolean(viewData.isHidden);
		formData.paymentTypeExpireMessage = viewData.paymentTypeExpireMessage as string;
		formData.patientIdUlid = viewData.patientIdUlid as string;
		if (viewData.paymentTypeValue === PaymentTypeEnum.SELF_PAY) {
			formData.paymentTypeId = viewData.paymentTypeId;
			formData.paymentTypeValue = viewData.paymentTypeValue;
			formData.isSelectedForVisit = true as boolean;
			formData.isActive = true as boolean;
			formData.selfPaymentModes = isArray(viewData?.selfPayPaymentModes)
				? viewData.selfPayPaymentModes.map(item => SelfPayPaymentModeFormModel.mapFromViewModel(item))
				: [];
			return formData;
		}
		formData.isActive = viewData.isActive as boolean;
		formData.paymentTypeId = viewData.paymentTypeId;
		formData.paymentTypeValue = viewData.paymentTypeValue;
		formData.patientPaymentMethodIdUlid = viewData.patientPaymentMethodIdUlid;
		formData.note = viewData.note;
		formData.document = [...viewData.documents];
		if (viewData.documents) {
			formData.images = viewData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
			formData.addedDocument = formData.images.map(item => item.id) as string[];
		} else {
			formData.images = [];
			formData.addedDocument = [];
		}
		if (viewData.paymentTypeValue === PaymentTypeEnum.INSURANCE) {
			formData.paymentTypeFormGroup = PatientMedBenefitInsuranceFormModel.mapFromViewModel(
				viewData.paymentTypeViewModel
					? (viewData.paymentTypeViewModel as PatientMedBenefitInsuranceViewModel)
					: new PatientMedBenefitInsuranceViewModel(),
				viewData.coverageAmount as number
			);
			formData.paymentTypeExpireMessage = isBefore(
				getCurrentDateTime(),
				formData.paymentTypeFormGroup.validityEndDate as string
			)
				? `${viewData.paymentTypeValue} policy cover duration exceeds`
				: "";
			formData.isSelectedForVisit = !formData.paymentTypeExpireMessage;
		} else if (viewData.paymentTypeValue === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT) {
			formData.paymentTypeFormGroup = PatientMedBenefitCompanyContractFormModel.mapFromViewModel(
				viewData.paymentTypeViewModel
					? (viewData.paymentTypeViewModel as PatientMedBenefitCompanyContractViewModel)
					: new PatientMedBenefitCompanyContractViewModel(),
				viewData.coverageAmount as number
			);
			formData.paymentTypeExpireMessage = isBefore(
				getCurrentDateTime(),
				formData.paymentTypeFormGroup.validityEndDate as string
			)
				? `${viewData.paymentTypeValue} policy cover duration exceeds`
				: "";
			formData.isSelectedForVisit = !formData.paymentTypeExpireMessage;
		} else if (viewData.paymentTypeValue === PaymentTypeEnum.GOVERNMENT_MANAGEMENT) {
			formData.paymentTypeFormGroup = PatientMedBenefitGovermentFormModel.mapFromViewModel(
				viewData.paymentTypeViewModel
					? (viewData.paymentTypeViewModel as any)
					: new PatientMedBenefitGovermentFormModel()
			);
			formData.payerTypeLink = viewData.payerTypeLink;
			formData.isSelectedForVisit = viewData.isSelectedForVisit ?? false;
		}
		return formData;
	}
}

interface IPatientDocumentForm {
	idUlid: FormControl<string | null> | string | null;
	evidenceId: FormControl<number | null> | number | null;
	evidenceValue: FormControl<string | null> | string | null;
	documentName: FormControl<string | null> | string | null;
	documents: FormControl<Array<IAttachment>> | Array<IAttachment>;
	deletedDocuments: FormControl<Array<string> | null> | Array<string> | null;
	addedDocuments: FormControl<Array<string> | null> | Array<string> | null;
}

export class PatientDocumentForm implements IPatientDocumentForm {
	idUlid = new FormControl<string | null>(null);
	evidenceId = new FormControl<number | null>(null, { nonNullable: true });
	evidenceValue = new FormControl<string | null>(null);
	documentName = new FormControl<string | null>(null, { nonNullable: true });
	documents = new FormControl<Array<IAttachment>>([], { validators: [Validators.required], nonNullable: true });
	deletedDocuments = new FormControl<Array<string> | null>([]);
	addedDocuments = new FormControl<Array<string> | null>([]);
}

export class PatientDocumentFormModel extends ProgressStatus implements IPatientDocumentForm {
	idUlid: string | null;
	evidenceId: number | null;
	evidenceValue: string | null;
	documentName: string | null;
	documents: Array<IAttachment>;
	addedDocuments: Array<string>;
	deletedDocuments: Array<string>;
	swiperImages: Array<SwiperItemViewModel>;
	recordedVersion: number;
	updatedBy: IRecordedBy;
	updatedAt: string;

	static mapFromViewModel(viewData: PatientDocumentViewModel) {
		const formData = new PatientDocumentFormModel();
		formData.idUlid = viewData.idUlid as string;
		formData.evidenceId = viewData.evidenceId;
		formData.evidenceValue = viewData.evidenceValue;
		formData.documents = Array.isArray(viewData.documents) ? viewData.documents : [];
		formData.documentName = viewData.documentName;
		formData.swiperImages = viewData.swiperImages;
		formData.isSaving = false;
		formData.recordedVersion = viewData.recordedVersion;
		formData.updatedBy = viewData.updatedBy;
		formData.updatedAt = viewData.updatedAt;
		return formData;
	}

	static mapImages(formData: PatientDocumentFormModel, documents: IAttachment[]) {
		formData.swiperImages = [];
		formData.addedDocuments = [];
		if (Array.isArray(documents)) {
			const document = documents[0];
			formData.swiperImages.push(SwiperItemViewModel.mapFromHttpModel(document));
			formData.addedDocuments.push(document.idUlid as string);
		} else {
			const document = documents as IAttachment;
			formData.swiperImages.push(SwiperItemViewModel.mapFromHttpModel(document));
			formData.addedDocuments.push(document.idUlid as string);
		}
	}
}

interface ISelfPayFormGroup {
	paymentModeFormGroupArray?: FormArray<FormGroup<SelfPayPaymentModeForm>> | SelfPayPaymentModeFormModel[];
}

export class SelfPayFormGroup implements ISelfPayFormGroup {
	paymentModeFormGroupArray = new FormArray<FormGroup<SelfPayPaymentModeForm>>([]);
}

export class SelfPayFormGroupModel implements ISelfPayFormGroup {
	paymentModeFormGroupArray: SelfPayPaymentModeFormModel[];

	static mapFromViewModel(viewData: SelfPayPaymentModeFormModel[]) {
		const formData = new SelfPayFormGroupModel();
		formData.paymentModeFormGroupArray = viewData?.length ? viewData : [];

		return formData;
	}
}

interface ISelfPayPaymentModeForm {
	id: FormControl<string | null> | string | null;
	paymentModeId: FormControl<number | null> | number | null;
	paymentModeValue: FormControl<string | null> | string | null;
	isDefault: FormControl<boolean | null> | boolean | null;
	walletBalance: FormControl<string | null> | string | null;
	walletIdUlid: FormControl<string | null> | string | null;
	cardDetail: FormGroup<CardDetailForm | null> | CardDetailFormModel | null;
}

export class SelfPayPaymentModeForm implements ISelfPayPaymentModeForm {
	id = new FormControl<string | null>(null);
	paymentModeId = new FormControl<number | null>(null);
	paymentModeValue = new FormControl<string | null>(null);
	walletBalance = new FormControl<string | null>(null);
	walletIdUlid = new FormControl<string | null>(null);
	isDefault = new FormControl<boolean | null>(null);
	cardDetail = new FormGroup<CardDetailForm | null>(new CardDetailForm());
}

export class SelfPayPaymentModeFormModel implements ISelfPayPaymentModeForm {
	id: string | null;
	paymentModeId: number | null;
	paymentModeValue: string | null;
	walletBalance: string | null;
	walletIdUlid: string | null;
	isDefault: boolean | null;
	cardDetail: CardDetailFormModel | null;

	static mapFromViewModel(viewData: SelfPayModesViewModel): SelfPayPaymentModeFormModel {
		const formData = new SelfPayPaymentModeFormModel();
		formData.id = viewData.idUlid;
		formData.paymentModeId = viewData.paymentModeId;
		formData.paymentModeValue = viewData.paymentModeLabel;
		formData.walletBalance = viewData.walletBalance;
		formData.walletIdUlid = viewData.walletIdUlid;
		formData.isDefault = viewData.isDefault;
		formData.cardDetail =
			viewData?.cardsData && viewData.cardsData[0] ? CardDetailFormModel.mapFromViewModel(viewData.cardsData[0]) : null;
		return formData;
	}
}

interface ICardDetailForm {
	id: FormControl<number | null> | number | null;
	cardNumber: FormControl<string | null> | string | null;
	expiry: FormControl<string | null> | string | null;
	cvv: FormControl<string | null> | string | null;
	ppmSelfPayIdUlid: FormControl<string | null> | string | null;
}

export class CardDetailForm implements ICardDetailForm {
	id = new FormControl<number | null>(null);
	cardNumber = new FormControl<string | null>(null, {
		validators: [Validators.required, cardNumberLengthCheck(8, 20)]
	});
	expiry = new FormControl<string | null>(null, { validators: [Validators.required, cardExpiryRangeValidator()] });
	cvv = new FormControl<string | null>(null, {
		validators: [Validators.required, Validators.pattern(NUMBER_WITHOUT_DECIMAL_REGEXP), Validators.minLength(3)]
	});
	ppmSelfPayIdUlid = new FormControl<string | null>(null);
}

export class CardDetailFormModel implements ICardDetailForm {
	id: number | null;
	cardNumber: string | null;
	expiry: string | null;
	cvv: string | null;
	ppmSelfPayIdUlid: string | null;

	static mapFromViewModel(viewData: CardDetailViewModel): CardDetailFormModel {
		const formData = new CardDetailFormModel();
		formData.id = viewData.idInt;
		formData.cardNumber = viewData.cardNumber.replace(/(\d{4})/g, "$1 ");
		formData.expiry = viewData.cardValidTo ? formatDateTime(viewData.cardValidTo, "MM/YY") : null;
		formData.cvv = viewData.cvv;
		formData.ppmSelfPayIdUlid = viewData.ppmSelfPayIdUlid;
		return formData;
	}
}
