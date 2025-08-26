import { isArray } from "lodash";
import moment from "moment";

import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { OpdCertificateFormEnum } from "@shared/enums/opd-certificate-forms-type.enum";
import { isEmptyObj, isNullOrUndefined } from "@shared/functions";
import {
	formatDate,
	formatDateTime,
	formatLocalDateTime,
	getCurrentDateTime,
	parseDate
} from "@shared/functions/date.functions";

import { ProgressStatus } from "../computed-classes/progress-status";
import { IDateRange } from "../interfaces/base/IBase";
import { IAttachment } from "../interfaces/http/IAttachment";
import { IHospitalRelatedIllnessForm } from "../interfaces/http/IPatientCertificateAndForms";
import { DeclarationCertificateRequestViewModel } from "../view/declaration-certification--request.view";
import { MedicalCertificateAcConditionedRequestViewModel } from "../view/medical-certificate-ac-conditioned-request.view";
import { MedicalCertificateDriverLicenseViewModel } from "../view/medical-certificate-driver-license.view";
import { MedicalCertificateRequestViewModel } from "../view/medical-certificate-request.view";
import { MedicalDivisionMeahViewModel } from "../view/medical-division-meah.view";
import { MedicalCertificateRequestFiveViewModel } from "../view/medical-request-certificate-five.view";
import {
	InsuranceConsentFormViewModel,
	InsuranceFormViewModel,
	InsuranceHospitalFormViewModel,
	InsuranceHospitalRelatedIllnessViewModel,
	MedicalCertificateViewModel,
	PhysicalTherapyCertificateFormViewModel,
	ReferralFormV2ViewModel,
	ReferralFormViewModel,
	ReimburseItemsViewModel,
	ReimbursementViewModel
} from "../view/patient-certificate-and-forms.view";
import { ProstheticCertificatesRequestViewModel } from "../view/prosethetic-certificate-request.view";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

// Certificate and Form Array
interface ICertAndFormArray {
	certAndLangSelector: FormGroup<LangAndCertSelectorForm> | LangAndCertSelectorFormModel | null;
	certAndForm:
		| FormGroup<any>
		| MedCertMotherAndChildFormModel
		| MedCertMeaFormModel
		| InsuranceFormModel
		| ReimbursementFormModel
		| ReferralFormModel
		| PhysicalTherapyCertificateFormModel
		| MedicalDivisinMeahFormModel
		| MedicalCertificateRequestFormModel
		| ReferralFormV2ViewModel
		| null;
}

export class CertAndFormGroup<T = any> implements ICertAndFormArray {
	certAndLangSelector = new FormGroup<LangAndCertSelectorForm>(new LangAndCertSelectorForm());
	// @ts-ignore
	certAndForm = new FormGroup<T>({});
}

export class CertAndFormArrayModel implements ICertAndFormArray {
	certAndLangSelector: LangAndCertSelectorFormModel | null;
	certAndForm:
		| MedCertMotherAndChildFormModel
		| MedCertMeaFormModel
		| InsuranceFormModel
		| ReimbursementFormModel
		| ReferralFormModel
		| PhysicalTherapyCertificateFormModel
		| MedicalDivisinMeahFormModel
		| MedicalCertificateRequestFormModel
		| ReferralFormV2ViewModel
		| null;
}

export class CertAndFormPatchData {
	mea_physical_therapy_certificate_response: PhysicalTherapyCertificateFormModel;

	static generateLangForm(value: {
		certAndFormTypeId: number;
		languageId?: number;
		languageValue?: string;
		certAndFormTypeValue: string;
		certAndFormMode: string;
		updatedAt: string;
		updatedBy: string;
	}): FormGroup<LangAndCertSelectorForm> {
		const fb = new FormBuilder();

		const langFG = fb.group<LangAndCertSelectorForm>(new LangAndCertSelectorForm());

		langFG.patchValue(value);

		return langFG;
	}

	static mapFromViewModel(viewData: any): FormArray<FormGroup<CertAndFormGroup>> {
		const fb = new FormBuilder();

		const newFormArray = fb.array<FormGroup<CertAndFormGroup>>([]);

		for (let cert of viewData) {
			const key: any = Object.keys(cert)[0];
			const value: any = Object.values(cert)[0];
			const updatedAt = value?.updated_at ? formatLocalDateTime(value.updated_at, DATETIME_DISPLAY_FORMAT) : "";
			const updatedBy = value?.updated_by_name;

			if (isNullOrUndefined(value) || isEmptyObj(value)) continue;
			let overallcertFG;

			switch (
				key //TODO: to change to certificate id rather than key
			) {
				case "mea_physical_therapy_certificate_response":
					const ptCertFG = fb.group<PhysicalTherapyCertificateForm>(new PhysicalTherapyCertificateForm());

					ptCertFG.patchValue(PhysicalTherapyCertificateFormModel.mapFromView(value));

					overallcertFG = fb.group<CertAndFormGroup>({
						certAndForm: ptCertFG,
						//TODO: to get from API dynamically
						certAndLangSelector: this.generateLangForm({
							certAndFormTypeId: value.certificate_name.id,
							certAndFormTypeValue: OpdCertificateFormEnum.PHYSICAL_THERAPY_CERTIFICATE,
							languageId: value.view_language.id,
							languageValue: value.view_language.name,
							certAndFormMode: "view",
							updatedAt,
							updatedBy
						})
					});
					break;

				case "medical_certificate5_response":
					const med5CertFG = fb.group<MedicalCertificateRequestFiveForm>(new MedicalCertificateRequestFiveForm());

					med5CertFG.patchValue(MedicalCertificateRequestFiveFormModel.mapFromViewModel(value));

					overallcertFG = fb.group<CertAndFormGroup>({
						certAndForm: med5CertFG,
						//TODO: to get from API dynamically
						certAndLangSelector: this.generateLangForm({
							certAndFormTypeId: value.certificate_name.id,
							certAndFormTypeValue: OpdCertificateFormEnum.MEDICAL_CERTIFICATE_5,
							languageId: value.view_language.id,
							languageValue: value.view_language.name,
							certAndFormMode: "view",
							updatedAt,
							updatedBy
						})
					});
					break;

				case "mea_certificates_response":
					const meaCertFG = fb.group<MedicalCertificateRequestForm>(new MedicalCertificateRequestForm());
					meaCertFG.patchValue(MedicalCertificateRequestFormModel.mapFromViewModel(value));

					overallcertFG = fb.group<CertAndFormGroup>({
						certAndForm: meaCertFG,
						//TODO: to get from API dynamically
						certAndLangSelector: this.generateLangForm({
							certAndFormTypeId: value.certificate_name.id,
							certAndFormTypeValue: OpdCertificateFormEnum.MEDICAL_CERITIFICATE,
							languageId: value.view_language.id,
							languageValue: value.view_language.name,
							certAndFormMode: "view",
							updatedAt,
							updatedBy
						})
					});
					break;

				case "mdmea_certificates_response":
					const mdMeaCertFG = fb.group<MedicalDivisinMeahForm>(new MedicalDivisinMeahForm());

					mdMeaCertFG.patchValue(MedicalDivisinMeahFormModel.mapFromViewModel(value));

					overallcertFG = fb.group<CertAndFormGroup>({
						certAndForm: mdMeaCertFG,
						//TODO: to get from API dynamically
						certAndLangSelector: this.generateLangForm({
							certAndFormTypeId: value.certificate_name.id,
							certAndFormTypeValue: value.certificate_name.name,
							languageId: value.view_language.id,
							languageValue: value.view_language.name,
							certAndFormMode: "view",
							updatedAt,
							updatedBy
						})
					});
					break;

				case "declaration_certificate_response":
					break;

				case "medical_certificate_air_condition_response":
					const airConditionFG = fb.group<MedicalCertificateAcConditionedRequestForm>(
						new MedicalCertificateAcConditionedRequestForm()
					);

					airConditionFG.patchValue(MedicalCertificateAcConditionedRequestFormModel.mapFromViewModel(value));
					overallcertFG = fb.group<CertAndFormGroup>({
						certAndForm: airConditionFG,
						//TODO: to get from API dynamically
						certAndLangSelector: this.generateLangForm({
							certAndFormTypeId: value.certificate_name.id,
							certAndFormTypeValue: OpdCertificateFormEnum.MEDICAL_CERTIFICATE_FOR_WORKING_IN_AC_ENVIRONMENTS,
							languageId: value.view_language.id,
							languageValue: value.view_language.name,
							certAndFormMode: "view",
							updatedAt,
							updatedBy
						})
					});
					break;

				case "medical_certificate_driver_license_response":
					const driverCertFG = fb.group<MedicalCertificateDriverLicenseForm>(new MedicalCertificateDriverLicenseForm());

					driverCertFG.patchValue(MedicalCertificateDriverLicenseFormModel.mapFromViewModel(value));
					overallcertFG = fb.group<CertAndFormGroup>({
						certAndForm: driverCertFG,
						//TODO: to get from API dynamically
						certAndLangSelector: this.generateLangForm({
							certAndFormTypeId: value.certificate_name.id,
							certAndFormTypeValue: OpdCertificateFormEnum.MEDICAL_CERTIFICATE_FOR_DRIVERS_LICENSE,
							languageId: value.view_language.id,
							languageValue: value.view_language.name,
							certAndFormMode: "view",
							updatedAt,
							updatedBy
						})
					});
					break;

				case "prosthetic_organ_certificate_response":
					const otherItemsCertFG = fb.group<ProstheticCertificatesRequestForm>(new ProstheticCertificatesRequestForm());

					otherItemsCertFG.patchValue(ProstheticCertificatesRequestFormModel.mapFromViewModel(value));

					overallcertFG = fb.group<CertAndFormGroup>({
						certAndForm: otherItemsCertFG,
						//TODO: to get from API dynamically
						certAndLangSelector: this.generateLangForm({
							certAndFormTypeId: value.certificate_name.id,
							certAndFormTypeValue: OpdCertificateFormEnum.CERTIFICATES_FOR_MEDICINES_PROSTHETIC_ORGANS,
							languageId: value.view_language.id,
							languageValue: value.view_language.name,
							certAndFormMode: "view",
							updatedAt,
							updatedBy
						})
					});
					break;

				case "referral_certificates_response":
					const referralFG = fb.group<ReferralFormV2CertificatesRequestForm>(
						new ReferralFormV2CertificatesRequestForm()
					);

					referralFG.patchValue(ReferralFormV2RequestFormModel.mapFromViewModel(ReferralFormV2ViewModel.mapFromView(value)));
					overallcertFG = fb.group<CertAndFormGroup>({
						certAndForm: referralFG,
						//TODO: to get from API dynamically
						certAndLangSelector: this.generateLangForm({
							certAndFormTypeId: value.certificate_name.id,
							certAndFormTypeValue: OpdCertificateFormEnum.REFERRALV2,
							languageId: value.view_language.id,
							languageValue: value.view_language.name,
							certAndFormMode: "view",
							updatedAt,
							updatedBy
						})
					});
					break;

				default:
					break;
			}

			if (overallcertFG) newFormArray.push(overallcertFG);
		}

		return newFormArray;
	}
}

// Language and Certificate Selector Form Model
interface ILangAndCertSelectorForm {
	languageId: FormControl<number | null> | number | null;
	languageValue: FormControl<string | null> | string | null;
	certAndFormTypeId: FormControl<number | null> | number | null;
	certAndFormTypeValue: FormControl<string | null> | string | null;
	certAndFormMode: FormControl<string | null> | string | null;
	updatedBy: FormControl<string | null> | string | null;
	updatedAt: FormControl<string | null> | string | null;
}

export class LangAndCertSelectorForm implements ILangAndCertSelectorForm {
	languageId = new FormControl<number | null>(null);
	languageValue = new FormControl<string>("");
	certAndFormTypeId = new FormControl<number | null>(null);
	certAndFormTypeValue = new FormControl<string>("");
	certAndFormMode = new FormControl<string>("add");
	updatedBy = new FormControl<string | null>(null);
	updatedAt = new FormControl<string | null>(null);
}

export class LangAndCertSelectorFormModel implements ILangAndCertSelectorForm {
	languageId: number | null;
	languageValue: string | null;
	certAndFormTypeId: number | null;
	certAndFormTypeValue: string | null;
	certAndFormMode: string | null;
	updatedBy: string | null;
	updatedAt: string | null;
}

// signature formgroup
interface ISignatureGroup {
	sign: FormControl<IAttachment | null> | IAttachment | null;
	signatureOwnerIdUlid: FormControl<string | null> | string | null;
	signatureIdUlid: FormControl<string | null> | string | null;
	signerName: FormControl<string | null> | string | null;
	position: FormControl<string | null> | string | null;
	signBase64: FormControl<string | null> | string | null;
}

export class SignatureGroupForm implements ISignatureGroup {
	sign = new FormControl<IAttachment | null>(null);
	signatureOwnerIdUlid = new FormControl<string | null>(null);
	signatureIdUlid = new FormControl<string | null>(null);
	signerName = new FormControl<string | null>(null);
	position = new FormControl<string | null>(null);
	signBase64 = new FormControl<string | null>(null);
}

export class SignatureGroupFormModel implements ISignatureGroup {
	sign: IAttachment | null;
	signatureOwnerIdUlid: string | null;
	signatureIdUlid: string | null;
	signerName: string | null;
	position: string | null;
	signBase64: string | null;

	static mapFromView(attachent: IAttachment): SignatureGroupFormModel {
		const formData = new SignatureGroupFormModel();
		formData.sign = attachent;
		formData.signatureIdUlid = attachent.documentIdUlid;
		return formData;
	}
}

// Medical Certificate - Mother & Child Form Model

interface IMedCertMotherAndChild {
	createDate: FormControl<string | null> | string | null;
	patientHN: FormControl<string | null> | string | null;
	patientAN: FormControl<number | null> | number | null;
	department: FormControl<string | null> | string | null;
	patientName: FormControl<string | null> | string | null;
	age: FormControl<string | null> | string | null;
	medCerNo: FormControl<string | null> | string | null;
	doctorSign: FormGroup<SignatureGroupForm> | SignatureGroupFormModel | null;
	date: FormControl<string | null> | string | null;
	certificateType: FormControl<number | null> | number | null;
	diagnosis: FormControl<string | null> | string | null;
	doctorNote: FormControl<string | null> | string | null;
	recoveryDaysCount: FormControl<number | null> | number | null;
	recoveryDateRange: FormControl<IDateRange | null> | IDateRange | null;
	signDate: FormControl<string | null> | string | null;
}

export class MedCertMotherAndChildForm implements IMedCertMotherAndChild {
	createDate = new FormControl<string | null>(getCurrentDateTime());
	patientHN = new FormControl<string | null>(null);
	patientAN = new FormControl<number | null>(null);
	patientName = new FormControl<string | null>(null);
	department = new FormControl<string | null>(null);
	age = new FormControl<string | null>(null);
	medCerNo = new FormControl<string | null>(null);
	doctorSign = new FormGroup<SignatureGroupForm>(new SignatureGroupForm());
	date = new FormControl<string | null>(getCurrentDateTime());
	certificateType = new FormControl<number | null>(null);
	diagnosis = new FormControl<string | null>(null);
	doctorNote = new FormControl<string | null>(null);
	recoveryDaysCount = new FormControl<number | null>(null);
	recoveryDateRange = new FormControl<IDateRange | null>(null);
	signDate = new FormControl<string | null>(getCurrentDateTime());
}

export class MedCertMotherAndChildFormModel extends ProgressStatus implements IMedCertMotherAndChild {
	createDate: string | null;
	patientHN: string | null;
	patientAN: number | null;
	patientName: string | null;
	department: string | null;
	age: string | null;
	medCerNo: string | null;
	doctorSign: SignatureGroupFormModel;
	date: string | null;
	certificateType: number | null;
	diagnosis: string | null;
	doctorNote: string | null;
	recoveryDaysCount: number | null;
	recoveryDateRange: IDateRange | null;
	signDate: string | null;

	static mapFromView(viewData: MedicalCertificateViewModel): MedCertMotherAndChildFormModel {
		const formData = new MedCertMotherAndChildFormModel();
		if (viewData.doctorSignature) {
			formData.doctorSign.sign = viewData.doctorSignature as IAttachment;
			formData.doctorSign.signatureIdUlid = viewData.doctorSignature.documentIdUlid as string;
		}
		formData.date = getCurrentDateTime();
		formData.certificateType = viewData.certificateTypeId;
		formData.diagnosis = viewData.diagnosisText;
		formData.recoveryDaysCount = viewData.recoveryDays;
		formData.recoveryDateRange = {
			begin: viewData.recoveryFromDateTime as string,
			end: viewData.recoveryToDateTime as string
		};
		formData.signDate = getCurrentDateTime();

		return formData;
	}
}

// Medical Certificate Mea Form
interface IMedCertMeaForm {
	doctorSign: FormGroup<SignatureGroupForm> | SignatureGroupFormModel | null;
	certificateType: FormControl<number | null> | number | null;
	doctorId: FormControl<string | null> | string | null;
	doctorName: FormControl<string | null> | string | null;
	licenseNo: FormControl<string | null> | string | null;
	date: FormControl<string | null> | string | null;
	diagnosis: FormControl<string | null> | string | null;
	doctorNote: FormControl<string | null> | string | null;
	operation: FormControl<string | null> | string | null;
	recoveryDaysCount: FormControl<number | null> | number | null;
	recoveryDateRange: FormControl<IDateRange | null> | IDateRange | null;
	restDaysCount: FormControl<number | null> | number | null;
	restDateRange: FormControl<IDateRange | null> | IDateRange | null;
	signDate: FormControl<string | null> | string | null;
}

export class MedCertMeaForm implements IMedCertMeaForm {
	doctorSign = new FormGroup<SignatureGroupForm>(new SignatureGroupForm());
	certificateType = new FormControl<number | null>(null);
	doctorId = new FormControl<string | null>(null);
	doctorName = new FormControl<string | null>(null);
	licenseNo = new FormControl<string | null>(null);
	date = new FormControl<string | null>(getCurrentDateTime());
	diagnosis = new FormControl<string | null>(null);
	doctorNote = new FormControl<string | null>(null);
	operation = new FormControl<string | null>(null);
	recoveryDaysCount = new FormControl<number | null>(null);
	recoveryDateRange = new FormControl<IDateRange | null>(null);
	restDaysCount = new FormControl<number | null>(null);
	restDateRange = new FormControl<IDateRange | null>(null);

	signDate = new FormControl<string | null>(getCurrentDateTime());
}

export class MedCertMeaFormModel extends ProgressStatus implements IMedCertMeaForm {
	doctorSign: SignatureGroupFormModel;
	certificateType: number | null;
	doctorId: string | null;
	doctorName: string | null;
	licenseNo: string | null;
	date: string | null;
	diagnosis: string | null;
	doctorNote: string | null;
	operation: string | null;
	recoveryDaysCount: number | null;
	recoveryDateRange: IDateRange | null;
	restDaysCount: number | null;
	restDateRange: IDateRange | null;
	signDate: string | null;

	static mapFromView(viewData: MedicalCertificateViewModel): MedCertMeaFormModel {
		const formData = new MedCertMeaFormModel();
		if (viewData.doctorSignature) {
			formData.doctorSign.sign = viewData.doctorSignature as IAttachment;
			formData.doctorSign.signatureIdUlid = viewData.doctorSignature.documentIdUlid as string;
		}
		formData.date = getCurrentDateTime();
		formData.certificateType = viewData.certificateTypeId;
		formData.diagnosis = viewData.diagnosisText;
		formData.recoveryDaysCount = viewData.recoveryDays;
		formData.recoveryDateRange = {
			begin: viewData.recoveryFromDateTime as string,
			end: viewData.recoveryToDateTime as string
		};
		formData.signDate = getCurrentDateTime();
		return formData;
	}
}

//Reimbursement Form Model
interface IReimbursementForm {
	id: FormControl<string | null> | string | null;
	reimburseId: FormControl<string | null> | string | null;
	createDate: FormControl<string | null> | string | null;
	patientName: FormControl<string | null> | string | null;
	patientId: FormControl<string | null> | string | null;
	doctorSign: FormArray<FormGroup<SignatureGroupForm>> | SignatureGroupFormModel[] | null;
	formType: FormControl<number | null> | number | null;
	diagnosis: FormControl<string | null> | string | null;
	amountsControls: FormArray<FormGroup<ReimbursementClaimControlsForm>> | Array<ReimbursementClaimControlsFormModel>;
	totalClaimableAmount: FormControl<number | null> | number | null;
	totalNonClaimableAmount: FormControl<number | null> | number | null;
	totalAmount: FormControl<number | null> | number | null;
	signDate: FormControl<string | null> | string | null;
}

export class ReimbursementForm implements IReimbursementForm {
	id = new FormControl<string | null>(null);
	reimburseId = new FormControl<string | null>(null);
	createDate = new FormControl<string | null>(null);
	patientName = new FormControl<string | null>(null);
	patientId = new FormControl<string | null>(null);
	doctorSign = new FormArray<FormGroup<SignatureGroupForm>>([]);
	formType = new FormControl<number | null>(null);
	diagnosis = new FormControl<string | null>(null);
	amountsControls = new FormArray<FormGroup<ReimbursementClaimControlsForm>>([]);
	totalClaimableAmount = new FormControl<number | null>(null);
	totalNonClaimableAmount = new FormControl<number | null>(null);
	totalAmount = new FormControl<number | null>(null);
	signDate = new FormControl<string | null>(getCurrentDateTime());
}

export class ReimbursementFormModel extends ProgressStatus implements IReimbursementForm {
	id: string | null;
	reimburseId: string | null;
	createDate: string | null;
	patientName: string | null;
	patientId: string | null;
	doctorSign: Array<SignatureGroupFormModel>;
	formType: number | null;
	diagnosis: string | null;
	amountsControls: Array<ReimbursementClaimControlsFormModel>;
	totalClaimableAmount: number | null;
	totalNonClaimableAmount: number | null;
	totalAmount: number | null;
	signDate: string | null;

	static mapFromView(viewData: ReimbursementViewModel): ReimbursementFormModel {
		const formData = new ReimbursementFormModel();
		formData.id = viewData.idUlid;
		if (isArray(viewData.doctorSignature)) {
			formData.doctorSign = viewData.doctorSignature
				? viewData.doctorSignature.map(item => SignatureGroupFormModel.mapFromView(item))
				: [];
		}
		formData.diagnosis = viewData.diagnosis;
		formData.amountsControls = [];
		formData.amountsControls = viewData.reimbursedItems
			? viewData.reimbursedItems.map(items => ReimbursementClaimControlsFormModel.mapFromView(items))
			: [];
		formData.totalAmount = parseInt(viewData.totalAmount as string);
		formData.signDate = getCurrentDateTime();
		return formData;
	}
}

interface IReimbursementClaimControlsForm {
	id: FormControl<number | null> | number | null;
	title: FormControl<string | null> | string | null;
	claimableAmount: FormControl<number | null> | number | null;
	nonClaimableAmount: FormControl<number | null> | number | null;
}

export class ReimbursementClaimControlsForm implements IReimbursementClaimControlsForm {
	id = new FormControl<number | null>(null);
	title = new FormControl<string | null>(null);
	claimableAmount = new FormControl<number | null>(null);
	nonClaimableAmount = new FormControl<number | null>(null);
}

export class ReimbursementClaimControlsFormModel implements IReimbursementClaimControlsForm {
	id: number | null;
	title: string | null;
	claimableAmount: number | null;
	nonClaimableAmount: number | null;

	static mapFromView(viewData: ReimburseItemsViewModel): ReimbursementClaimControlsFormModel {
		const formData = new ReimbursementClaimControlsFormModel();
		formData.id = viewData.id;
		formData.title = viewData.title;
		formData.claimableAmount = viewData.claimable;
		formData.nonClaimableAmount = viewData.nonClaimable;
		return formData;
	}
}

//Insurance Form Model
interface IInsuranceForm {
	idUlid: FormControl<string | null> | string | null;
	doctorSign: FormGroup<SignatureGroupForm> | SignatureGroupFormModel | null;
	formType: FormControl<number | null> | number | null;
	patientName: FormControl<string | null> | string | null;
	citizenId: FormControl<string | null> | string | null;
	sex: FormControl<number | null> | number | null;
	dob: FormControl<string | null> | string | null;
	ageYear: FormControl<number | null> | number | null;
	ageDay: FormControl<number | null> | number | null;
	occupation: FormControl<string | null> | string | null;
	mobileNo: FormControl<string | null> | string | null;
	teleNo: FormControl<string | null> | string | null;
	email: FormControl<string | null> | string | null;
	policyNo: FormControl<string | null> | string | null;
	certificateNo: FormControl<string | null> | string | null;
	otherCompanyName: FormControl<string | null> | string | null;
	otherPolicyNo: FormControl<string | null> | string | null;
	reasonForClaim: FormControl<number | null> | number | null;
	reasonForClaimValue: FormControl<string | null> | string | null;
	clinicalFinding: FormControl<string | null> | string | null;
	symptonsDays: FormControl<number | null> | number | null;
	illnessVisitDate: FormControl<string | null> | string | null;
	previousHospital: FormControl<string | null> | string | null;
	accidentDateTime: FormControl<string | null> | string | null;
	accidentLocation: FormControl<string | null> | string | null;
	causeOfAccident: FormControl<string | null> | string | null;
	affectedOrgan: FormControl<string | null> | string | null;
	isOtherDoctor: FormControl<boolean | null> | boolean | null;
	otherDoctor: FormControl<string | null> | string | null;
	otherDocLocation: FormControl<string | null> | string | null;
	pastTreatDate: FormControl<string | null> | string | null;
	payment: FormControl<number | null> | number | null;
	// consent form
	isConsent: FormControl<boolean | null> | boolean | null;
	consentForm: FormGroup<InsuranceConsentForm> | InsuranceConsentFormModel | null;
	forHospitalForm: FormGroup<InsuranceHospitalForm> | InsuranceHospitalFormModel | null;
	date: FormControl<string | null> | string | null;
	diagnosis: FormControl<string | null> | string | null;
	doctorNote: FormControl<string | null> | string | null;
	recoveryDaysCount: FormControl<number | null> | number | null;
	recoveryDateRange: FormControl<IDateRange | null> | IDateRange | null;
	signDate: FormControl<string | null> | string | null;
}

export class InsuranceForm implements IInsuranceForm {
	idUlid = new FormControl<string | null>(null);
	doctorSign = new FormGroup<SignatureGroupForm>(new SignatureGroupForm());
	formType = new FormControl<number | null>(null);
	patientName = new FormControl<string | null>(null);
	citizenId = new FormControl<string | null>(null);
	sex = new FormControl<number | null>(null);
	dob = new FormControl<string | null>(null);
	ageYear = new FormControl<number | null>(null);
	ageDay = new FormControl<number | null>(null);
	occupation = new FormControl<string | null>(null);
	mobileNo = new FormControl<string | null>(null);
	teleNo = new FormControl<string | null>(null);
	email = new FormControl<string | null>(null);
	policyNo = new FormControl<string | null>(null);
	certificateNo = new FormControl<string | null>(null);
	otherCompanyName = new FormControl<string | null>(null);
	otherPolicyNo = new FormControl<string | null>(null);
	reasonForClaim = new FormControl<number | null>(null);
	reasonForClaimValue = new FormControl<string | null>(null);
	clinicalFinding = new FormControl<string | null>(null);
	symptonsDays = new FormControl<number | null>(null);
	illnessVisitDate = new FormControl<string | null>(null);
	previousHospital = new FormControl<string | null>(null);
	accidentDateTime = new FormControl<string | null>(null);
	accidentLocation = new FormControl<string | null>(null);
	causeOfAccident = new FormControl<string | null>(null);
	affectedOrgan = new FormControl<string | null>(null);
	isOtherDoctor = new FormControl<boolean | null>(null);
	otherDoctor = new FormControl<string | null>(null);
	otherDocLocation = new FormControl<string | null>(null);
	pastTreatDate = new FormControl<string | null>(null);
	payment = new FormControl<number | null>(null);
	isConsent = new FormControl<boolean | null>(null);
	consentForm = new FormGroup<InsuranceConsentForm>(new InsuranceConsentForm());
	forHospitalForm = new FormGroup<InsuranceHospitalForm>(new InsuranceHospitalForm());
	date = new FormControl<string | null>(null);
	diagnosis = new FormControl<string | null>(null);
	doctorNote = new FormControl<string | null>(null);
	recoveryDaysCount = new FormControl<number | null>(null);
	recoveryDateRange = new FormControl<IDateRange | null>(null);
	signDate = new FormControl<string | null>(getCurrentDateTime());
}

export class InsuranceFormModel extends ProgressStatus implements IInsuranceForm {
	idUlid: string | null;
	doctorSign: SignatureGroupFormModel;
	formType: number | null;
	patientName: string | null;
	citizenId: string | null;
	sex: number | null;
	dob: string | null;
	ageYear: number | null;
	ageDay: number | null;
	occupation: string | null;
	mobileNo: string | null;
	teleNo: string | null;
	email: string | null;
	policyNo: string | null;
	certificateNo: string | null;
	otherCompanyName: string | null;
	otherPolicyNo: string | null;
	reasonForClaim: number | null;
	reasonForClaimValue: string | null;
	clinicalFinding: string | null;
	symptonsDays: number | null;
	illnessVisitDate: string | null;
	previousHospital: string | null;
	accidentDateTime: string | null;
	accidentLocation: string | null;
	causeOfAccident: string | null;
	affectedOrgan: string | null;
	isOtherDoctor: boolean | null;
	otherDoctor: string | null;
	otherDocLocation: string | null;
	pastTreatDate: string | null;
	payment: number | null;
	isConsent: boolean | null;
	consentForm: InsuranceConsentFormModel | null;
	forHospitalForm: InsuranceHospitalFormModel | null;
	date: string | null;
	diagnosis: string | null;
	doctorNote: string | null;
	recoveryDaysCount: number | null;
	recoveryDateRange: IDateRange | null;
	signDate: string | null;

	static mapFromView(viewData: InsuranceFormViewModel): InsuranceFormModel {
		const formData = new InsuranceFormModel();
		formData.idUlid = viewData.idUlid;
		if (viewData.doctorSignature) {
			formData.doctorSign.sign = viewData.doctorSignature as IAttachment;
			formData.doctorSign.signatureIdUlid = viewData.doctorSignature.documentIdUlid as string;
		}
		formData.teleNo = viewData.telephoneNumber;
		formData.certificateNo = viewData.certificateNumber;
		formData.clinicalFinding = viewData.pertinentClinicalFinding;
		formData.symptonsDays = viewData.patientSymptomsDuration;
		formData.previousHospital = viewData.previousHospital;
		formData.accidentDateTime = viewData.accidentDateTime;
		formData.accidentLocation = viewData.accidentLocation;
		formData.causeOfAccident = viewData.accidentCause;
		formData.affectedOrgan = viewData.woundInjuredOrgansNature;
		formData.isOtherDoctor = !!viewData.isPatientTreatedByOtherDoctorBefore;
		formData.otherDocLocation = viewData.location;
		formData.pastTreatDate = viewData.pastTreatmentDate;
		formData.payment = viewData.payment;
		formData.reasonForClaim = viewData.claimReasonId;
		formData.reasonForClaimValue = viewData.claimReasonValue;
		formData.consentForm = viewData.consentForm ? InsuranceConsentFormModel.mapFromView(viewData.consentForm) : null;
		formData.forHospitalForm = viewData.hospitalForm
			? InsuranceHospitalFormModel.mapFromView(viewData.hospitalForm)
			: null;
		if (viewData.otherInsurance) {
			formData.otherCompanyName = viewData.otherInsurance.companyName;
			formData.otherPolicyNo = viewData.otherInsurance.policyNumber;
		}
		return formData;
	}
}

interface IInsuranceConsentForm {
	insuredPerson: FormControl<string | null> | string | null;
	signDate: FormControl<string | null> | string | null;
	relationship: FormControl<string | null> | string | null;
	witnessName1: FormControl<string | null> | string | null;
	witnessName2: FormControl<string | null> | string | null;
	giver: FormControl<string | null> | string | null;
	giverConsent: FormControl<number | null> | number | null;
}

export class InsuranceConsentForm implements IInsuranceConsentForm {
	insuredPerson = new FormControl<string | null>(null);
	signDate = new FormControl<string | null>(getCurrentDateTime());
	relationship = new FormControl<string | null>(null);
	witnessName1 = new FormControl<string | null>(null);
	witnessName2 = new FormControl<string | null>(null);
	giver = new FormControl<string | null>(null);
	giverConsent = new FormControl<number | null>(null);
}

export class InsuranceConsentFormModel implements IInsuranceConsentForm {
	insuredPerson: string | null;
	signDate: string | null;
	relationship: string | null;
	witnessName2: string | null;
	witnessName1: string | null;
	giver: string | null;
	giverConsent: number | null;

	static mapFromView(viewData: InsuranceConsentFormViewModel): InsuranceConsentFormModel {
		const formData = new InsuranceConsentFormModel();
		formData.insuredPerson = viewData.insuredName;
		formData.signDate = viewData.signatureDate;
		formData.witnessName1 = viewData.firstWitnessName;
		formData.witnessName2 = viewData.secondWitnessName;
		formData.giver = viewData.giver;
		formData.giverConsent = viewData.givingConsentAsId;
		return formData;
	}
}

interface IInsuranceHospitalForm {
	chiefComplaints: FormControl<string | null> | string | null;
	presentIllness: FormControl<string | null> | string | null;
	physicalExamination: FormControl<string | null> | string | null;
	previousTreatment: FormControl<string | null> | string | null;
	relatedIllness:
		| FormControl<IHospitalRelatedIllnessForm[] | null>
		| (IHospitalRelatedIllnessForm | InsuranceHospitalRelatedIllnessFormModel)[]
		| null; // need to change to checkbox
	relatedIllnessDate: FormControl<string | null> | string | null;
	relatedIllnessTime: FormControl<string | null> | string | null;
	underlyingCondition: FormControl<string | null> | string | null;
	previousDiagnosis: FormControl<string | null> | string | null;
	adirw: FormControl<string | null> | string | null;
	conditionManageOutPatient: FormControl<boolean | null> | boolean | null;
	noConditionManageOutPatient: FormControl<string | null> | string | null;
	reasonOfAdmission: FormControl<string | null> | string | null;
	planOfTreatment: FormControl<string | null> | string | null;
	witnessName1: FormControl<string | null> | string | null;
	witnessName2: FormControl<string | null> | string | null;
}

export class InsuranceHospitalForm implements IInsuranceHospitalForm {
	chiefComplaints = new FormControl<string | null>(null);
	presentIllness = new FormControl<string | null>(null);
	physicalExamination = new FormControl<string | null>(null);
	previousTreatment = new FormControl<string | null>(null);
	relatedIllness = new FormControl<IHospitalRelatedIllnessForm[] | null>([]); // Change to checkbox
	relatedIllnessDate = new FormControl<string | null>(null);
	relatedIllnessTime = new FormControl<string | null>(null);
	underlyingCondition = new FormControl<string | null>(null);
	previousDiagnosis = new FormControl<string | null>(null);
	adirw = new FormControl<string | null>(null);
	conditionManageOutPatient = new FormControl<boolean | null>(null);
	noConditionManageOutPatient = new FormControl<string | null>(null);
	reasonOfAdmission = new FormControl<string | null>(null);
	planOfTreatment = new FormControl<string | null>(null);
	witnessName1 = new FormControl<string | null>(null);
	witnessName2 = new FormControl<string | null>(null);
}

export class InsuranceHospitalFormModel implements IInsuranceHospitalForm {
	chiefComplaints: string | null;
	presentIllness: string | null;
	physicalExamination: string | null;
	previousTreatment: string | null;
	relatedIllness: (IHospitalRelatedIllnessForm | InsuranceHospitalRelatedIllnessFormModel)[] | null;
	relatedIllnessDate: string | null;
	relatedIllnessTime: string | null;
	underlyingCondition: string | null;
	previousDiagnosis: string | null;
	adirw: string | null;
	conditionManageOutPatient: boolean | null;
	noConditionManageOutPatient: string | null;
	reasonOfAdmission: string | null;
	planOfTreatment: string | null;
	witnessName1: string | null;
	witnessName2: string | null;

	static mapFromView(viewData: InsuranceHospitalFormViewModel): InsuranceHospitalFormModel {
		const formData = new InsuranceHospitalFormModel();
		formData.previousTreatment = viewData.previousTreatment;
		formData.underlyingCondition = viewData.underlyingCondition;
		formData.previousDiagnosis = viewData.previousDiagnosis;
		formData.adirw = viewData.adiRW;
		formData.conditionManageOutPatient = viewData.canManagedOpd;
		formData.reasonOfAdmission = viewData.reasonOfAdmission;
		formData.planOfTreatment = viewData.planOfTreatment;
		formData.relatedIllness = viewData.relatedIllness
			? viewData.relatedIllness.map(item =>
					InsuranceHospitalRelatedIllnessFormModel.mapFromView(item as IHospitalRelatedIllnessForm)
			  )
			: [];
		return formData;
	}
}

interface IInsuranceHospitalRelatedIllnessForm {
	illnessType: FormControl<number | null> | number | null;
	illnessDate: FormControl<string | null> | string | null;
	illnessTime: FormControl<string | null> | string | null;
}

export class InsuranceHospitalRelatedIllnessForm implements IInsuranceHospitalRelatedIllnessForm {
	illnessType = new FormControl<number | null>(null);
	illnessDate = new FormControl<string | null>(null);
	illnessTime = new FormControl<string | null>(null);
}

export class InsuranceHospitalRelatedIllnessFormModel implements IInsuranceHospitalRelatedIllnessForm {
	illnessType: number | null;
	illnessDate: string | null;
	illnessTime: string | null;

	static mapFromView(
		viewData: InsuranceHospitalRelatedIllnessViewModel | IHospitalRelatedIllnessForm
	): InsuranceHospitalRelatedIllnessFormModel {
		const formData = new InsuranceHospitalRelatedIllnessFormModel();
		formData.illnessType = viewData.illnessType;
		formData.illnessDate = viewData.illnessDate;
		formData.illnessTime = viewData.illnessTime;
		return formData;
	}
}

// Referral Form

interface IReferralForm {
	id: FormControl<string | null> | string | null;
	referNo: FormControl<string | null> | string | null;
	createDate: FormControl<string | null> | string | null;
	department: FormControl<string | null> | string | null;
	instituteName: FormControl<string | null> | string | null;
	contactNumber: FormControl<string | null> | string | null;
	patientName: FormControl<string | null> | string | null;
	passportId: FormControl<string | null> | string | null;
	gender: FormControl<string | null> | string | null;
	age: FormControl<number | null> | number | null;
	address: FormControl<string | null> | string | null;
	doctorSign: FormGroup<SignatureGroupForm> | SignatureGroupFormModel | null;
	formType: FormControl<number | null> | number | null;
	toHospital: FormControl<string | null> | string | null;
	chiefComplaint: FormControl<string | null> | string | null;
	presentHistory: FormControl<string | null> | string | null;
	physicalExamination: FormControl<string | null> | string | null;
	patientPastHistory: FormControl<string | null> | string | null;
	resultLabXRay: FormControl<string | null> | string | null;
	diagnosis: FormControl<string | null> | string | null;
	resultOfTreatment: FormControl<string | null> | string | null;
	reasonForSend: FormControl<string | null> | string | null;
	otherNote: FormControl<string | null> | string | null;
	signDate: FormControl<string | null> | string | null;
}

export class ReferralForm implements IReferralForm {
	id = new FormControl<string | null>(null);
	referNo = new FormControl<string | null>(null);
	createDate = new FormControl<string | null>(getCurrentDateTime());
	department = new FormControl<string | null>(null);
	instituteName = new FormControl<string | null>(null);
	contactNumber = new FormControl<string | null>(null);
	patientName = new FormControl<string | null>(null);
	passportId = new FormControl<string | null>(null);
	gender = new FormControl<string | null>(null);
	age = new FormControl<number | null>(null);
	address = new FormControl<string | null>(null);
	doctorSign = new FormGroup<SignatureGroupForm>(new SignatureGroupForm());
	formType = new FormControl<number | null>(null);
	toHospital = new FormControl<string | null>(null);
	chiefComplaint = new FormControl<string | null>(null);
	presentHistory = new FormControl<string | null>(null);
	physicalExamination = new FormControl<string | null>(null);
	patientPastHistory = new FormControl<string | null>(null);
	resultLabXRay = new FormControl<string | null>(null);
	diagnosis = new FormControl<string | null>(null);
	resultOfTreatment = new FormControl<string | null>(null);
	reasonForSend = new FormControl<string | null>(null);
	otherNote = new FormControl<string | null>(null);
	signDate = new FormControl<string | null>(getCurrentDateTime());
}

export class ReferralFormModel extends ProgressStatus implements IReferralForm {
	id: string | null;
	referNo: string | null;
	createDate: string | null;
	department: string | null;
	instituteName: string | null;
	contactNumber: string | null;
	patientName: string | null;
	passportId: string | null;
	gender: string | null;
	age: number | null;
	address: string | null;
	doctorSign: SignatureGroupFormModel;
	formType: number | null;
	toHospital: string | null;
	chiefComplaint: string | null;
	presentHistory: string | null;
	physicalExamination: string | null;
	patientPastHistory: string | null;
	resultLabXRay: string | null;
	diagnosis: string | null;
	resultOfTreatment: string | null;
	reasonForSend: string | null;
	otherNote: string | null;
	signDate: string | null;

	static mapFromView(viewData: ReferralFormViewModel): ReferralFormModel {
		const formData = new ReferralFormModel();
		formData.id = viewData.idUlid;
		if (viewData.doctorSignature) {
			formData.doctorSign.sign = viewData.doctorSignature as IAttachment;
			formData.doctorSign.signatureIdUlid = viewData.doctorSignature.documentIdUlid as string;
		}
		formData.toHospital = viewData.toHospital;
		formData.patientPastHistory = viewData.patientFamilyHistory;
		formData.resultLabXRay = viewData.resultLabXray;
		formData.diagnosis = viewData.diagnosis;
		formData.resultOfTreatment = viewData.treatmentResult;
		formData.reasonForSend = viewData.referralReason;
		formData.diagnosis = viewData.diagnosis;
		return formData;
	}
}

interface IPhysicalTherapyCertificateForm {
	id: FormControl<number | null> | number | null;
	visit_uuid: FormControl<string | null> | string | null;
	visit_number: FormControl<number | null> | number | null;
	patient_id: FormControl<string | null> | string | null;
	patient_name: FormControl<string | null> | string | null;
	patient_name_local: FormControl<string | null> | string | null;
	doctor_uuid: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	doctor_name_local: FormControl<string | null> | string | null;
	license_number: FormControl<string | null> | string | null;
	date_from: FormControl<string | null> | string | null;
	date_to: FormControl<string | null> | string | null;
	medical_history_and_physical_examination: FormControl<string | null> | string | null;
	medical_history_and_physical_examination_local: FormControl<string | null> | string | null;
	physical_therapy_diagnosis: FormControl<string | null> | string | null;
	physical_therapy_diagnosis_local: FormControl<string | null> | string | null;
	physical_rehabilitation: FormControl<string | null> | string | null;
	physical_rehabilitation_local: FormControl<string | null> | string | null;
	certificate_name: FormControl<number | null> | number | null;
	admission_number: FormControl<string | null> | string | null;
	admission_id: FormControl<number | null> | number | null;
	view_language: FormControl<number | null> | number | null;
}

export class PhysicalTherapyCertificateForm implements IPhysicalTherapyCertificateForm {
	id = new FormControl<number | null>(null);
	certificate_name = new FormControl<number | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	visit_number = new FormControl<number | null>(null);
	patient_id = new FormControl<string | null>(null);
	patient_name = new FormControl<string | null>(null);
	patient_name_local = new FormControl<string | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
	doctor_name_local = new FormControl<string | null>(null);
	license_number = new FormControl<string | null>(null);
	date_from = new FormControl<string | null>(null);
	date_to = new FormControl<string | null>(null);
	medical_history_and_physical_examination = new FormControl<string | null>(null);
	medical_history_and_physical_examination_local = new FormControl<string | null>(null);
	physical_therapy_diagnosis = new FormControl<string | null>(null);
	physical_therapy_diagnosis_local = new FormControl<string | null>(null);
	physical_rehabilitation = new FormControl<string | null>(null);
	physical_rehabilitation_local = new FormControl<string | null>(null);
	admission_number = new FormControl<string | null>(null);
	admission_id = new FormControl<number | null>(null);
	view_language = new FormControl<number | null>(null);
}

export class PhysicalTherapyCertificateFormModel implements IPhysicalTherapyCertificateForm {
	id: any | null;
	certificate_name: any | null;
	visit_uuid: string | null;
	visit_number: number | null;
	patient_id: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	doctor_uuid: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	license_number: string | null;
	date_from: string | null;
	date_to: string | null;
	medical_history_and_physical_examination: string | null;
	medical_history_and_physical_examination_local: string | null;
	physical_therapy_diagnosis: string | null;
	physical_therapy_diagnosis_local: string | null;
	physical_rehabilitation: string | null;
	physical_rehabilitation_local: string | null;
	admission_number: string | null;
	admission_id: number | null;
	view_language: number | null;

	static mapFromView(viewData: PhysicalTherapyCertificateFormViewModel): PhysicalTherapyCertificateFormModel {
		const formData = new PhysicalTherapyCertificateFormModel();
		formData.id = viewData.id;
		formData.certificate_name = viewData.certificate_name.id;
		formData.visit_uuid = viewData.visit_uuid;
		formData.visit_number = viewData.visit_number;
		formData.patient_id = viewData.patient_id;
		formData.patient_name = viewData.patient_name;
		formData.patient_name_local = viewData.patient_name_local;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_name_local = viewData.doctor_name_local;
		formData.license_number = viewData.license_number;
		formData.date_from = viewData.date_from ? parseDate(viewData.date_from, "DD-MM-YYYY", "YYYY-MM-DD") : null;
		formData.date_to = viewData.date_to ? parseDate(viewData.date_to, "DD-MM-YYYY", "YYYY-MM-DD") : null;
		formData.medical_history_and_physical_examination = viewData.medical_history_and_physical_examination;
		formData.medical_history_and_physical_examination_local = viewData.medical_history_and_physical_examination_local;
		formData.physical_therapy_diagnosis = viewData.physical_therapy_diagnosis;
		formData.physical_therapy_diagnosis_local = viewData.physical_therapy_diagnosis_local;
		formData.physical_rehabilitation = viewData.physical_rehabilitation;
		formData.physical_rehabilitation_local = viewData.physical_rehabilitation_local;
		formData.admission_number = viewData.admission_number;
		formData.admission_id = viewData.admission_id;
		formData.view_language = viewData.view_language;
		return formData;
	}
}

interface IMedicalDivisinMeahForm {
	id: FormControl<number | null> | number | null;
	visit_uuid: FormControl<string | null> | string | null;
	visit_number: FormControl<number | null> | number | null;
	certificate_date: FormControl<string | null> | string | null;
	certificate_name: FormControl<number | null> | number | null;
	patient_id: FormControl<string | null> | string | null;
	patient_name: FormControl<string | null> | string | null;
	patient_name_local: FormControl<string | null> | string | null;
	offer: FormControl<string | null> | string | null;
	identification_number: FormControl<string | null> | string | null;
	diagnosis_disease: FormControl<string | null> | string | null;
	break_from: FormControl<string | null> | string | null;
	break_to: FormControl<string | null> | string | null;
	remark: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	doctor_name_local: FormControl<string | null> | string | null;
	license_number: FormControl<string | null> | string | null;
	sick_days: FormControl<number | null> | number | null;
	total_sick_days: FormControl<number | null> | number | null;
	remark_local: FormControl<string | null> | string | null;
	diagnosis_disease_local: FormControl<string | null> | string | null;
	admission_number: FormControl<string | null> | string | null;
	admission_id: FormControl<number | null> | number | null;
	view_language: FormControl<number | null> | number | null;
}

export class MedicalDivisinMeahForm implements IMedicalDivisinMeahForm {
	id = new FormControl<number | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	visit_number = new FormControl<number | null>(null);
	patient_id = new FormControl<string | null>(null);
	certificate_date = new FormControl<string | null>(null);
	certificate_name = new FormControl<number | null>(null);
	offer = new FormControl<string | null>(null);
	patient_name = new FormControl<string | null>(null);
	patient_name_local = new FormControl<string | null>(null);
	identification_number = new FormControl<string | null>(null);
	diagnosis_disease = new FormControl<string | null>(null);
	break_from = new FormControl<string | null>(null);
	break_to = new FormControl<string | null>(null);
	remark = new FormControl<string | null>(null);
	remark_local = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
	doctor_name_local = new FormControl<string | null>(null);
	license_number = new FormControl<string | null>(null);
	sick_days = new FormControl<number | null>(null);
	total_sick_days = new FormControl<number | null>(null);
	diagnosis_disease_local = new FormControl<string | null>(null);
	admission_number = new FormControl<string | null>(null);
	admission_id = new FormControl<number | null>(null);
	view_language = new FormControl<number | null>(null);
}

export class MedicalDivisinMeahFormModel implements IMedicalDivisinMeahForm {
	id: number | null;
	visit_uuid: string | null;
	visit_number: number | null;
	certificate_date: string | null;
	certificate_name: any | null;
	patient_id: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	offer: string | null;
	identification_number: string | null;
	diagnosis_disease: string | null;
	break_from: string | null;
	break_to: string | null;
	remark: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	license_number: string | null;
	sick_days: number | null;
	total_sick_days: number | null;
	remark_local: string | null;
	diagnosis_disease_local: string | null;
	admission_number: string | null;
	admission_id: number | null;
	view_language: number | null;

	static mapFromViewModel(viewData: MedicalDivisionMeahViewModel): MedicalDivisinMeahFormModel {
		let formData = new MedicalDivisinMeahFormModel();
		formData.id = viewData.id;
		formData.visit_uuid = viewData.visit_uuid;
		formData.visit_number = viewData.visit_number;
		formData.patient_id = viewData.patient_id;
		formData.certificate_date = viewData.certificate_date ? formatDate(viewData.certificate_date) : null;
		formData.certificate_name = viewData.certificate_name?.id ?? null;
		formData.offer = viewData.offer;
		formData.patient_name = viewData.patient_name;
		formData.patient_name_local = viewData.patient_name_local;
		formData.identification_number = viewData.identification_number;
		formData.diagnosis_disease = viewData.diagnosis_disease;
		formData.break_from = viewData.break_from ? parseDate(viewData.break_from, "DD-MM-YYYY", "YYYY-MM-DD") : null;
		formData.break_to = viewData.break_to ? parseDate(viewData.break_to, "DD-MM-YYYY", "YYYY-MM-DD") : null;
		formData.remark = viewData.remark;
		formData.remark_local = viewData.remark_local;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_name_local = viewData.doctor_name_local;
		formData.license_number = viewData.license_number;
		formData.sick_days = viewData.sick_days;
		formData.total_sick_days = viewData.total_sick_days;
		formData.diagnosis_disease_local = viewData.diagnosis_disease_local;
		formData.admission_number = viewData.admission_number;
		formData.admission_id = viewData.admission_id;
		formData.view_language = viewData.view_language;
		return formData;
	}
}

interface IMedicalCertificateRequestForm {
	id: FormControl<number | null> | number | null;
	certificate_name: FormControl<any | null> | number | null;
	patient_id: FormControl<string | null> | string | null;
	patient_name: FormControl<string | null> | string | null;
	patient_name_local: FormControl<string | null> | string | null;
	visit_uuid: FormControl<string | null> | string | null;
	visit_number: FormControl<number | null> | number | null;
	date_of_writing: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	doctor_name_local: FormControl<string | null> | string | null;
	professional_number: FormControl<string | null> | string | null;
	visit_date: FormControl<string | null> | string | null;
	diagnosis_disease: FormControl<string | null> | string | null;
	diagnosis_disease_local: FormControl<string | null> | string | null;
	surgery_details_local: FormControl<string | null> | string | null;
	surgery_details: FormControl<string | null> | string | null;
	examination_service: FormControl<number | null> | number | null;
	examination_service_date: FormControl<string | null> | string | null;
	admitted: FormControl<number | null> | number | null;
	admit_date_range?: FormControl<any | null> | string | null;
	break_date_range?: FormControl<any | null> | string | null;
	admitted_days: FormControl<number | null> | number | null;
	admitted_from: FormControl<string | null> | string | null;
	admitted_to: FormControl<string | null> | string | null;
	break_details: FormControl<number | null> | number | null;
	break_days: FormControl<number | null> | number | null;
	break_from: FormControl<string | null> | string | null;
	break_to: FormControl<string | null> | string | null;
	other: FormControl<number | null> | number | null;
	other_details: FormControl<string | null> | string | null;
	other_details_local: FormControl<string | null> | string | null;
	time: FormControl<string | null> | string | null;
	admission_number: FormControl<string | null> | string | null;
	admission_id: FormControl<number | null> | number | null;
	view_language: FormControl<number | null> | number | null;
}

export class MedicalCertificateRequestForm implements IMedicalCertificateRequestForm {
	id = new FormControl<number | null>(null);
	certificate_name = new FormControl<number | null>(null);
	patient_id = new FormControl<string | null>(null);
	patient_name = new FormControl<string | null>(null);
	patient_name_local = new FormControl<string | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	visit_number = new FormControl<number | null>(null);
	date_of_writing = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
	doctor_name_local = new FormControl<string | null>(null);
	professional_number = new FormControl<string | null>(null);
	visit_date = new FormControl<string | null>(null);
	diagnosis_disease = new FormControl<string | null>(null);
	diagnosis_disease_local = new FormControl<string | null>(null);
	surgery_details_local = new FormControl<string | null>(null);
	surgery_details = new FormControl<string | null>(null);
	examination_service = new FormControl<number | null>(null);
	examination_service_date = new FormControl<string | null>(null);
	admitted = new FormControl<number | null>(null);
	admit_date_range = new FormControl<any | null>(null);
	admitted_days = new FormControl<number | null>(null);
	admitted_from = new FormControl<string | null>(null);
	admitted_to = new FormControl<string | null>(null);
	break_details = new FormControl<number | null>(null);
	break_days = new FormControl<number | null>(null);
	break_from = new FormControl<string | null>(null);
	break_to = new FormControl<string | null>(null);
	break_date_range = new FormControl<any | null>(null);
	other = new FormControl<number | null>(null);
	other_details = new FormControl<string | null>(null);
	other_details_local = new FormControl<string | null>(null);
	time = new FormControl<string | null>(null);
	admission_number = new FormControl<string | null>(null);
	admission_id = new FormControl<number | null>(null);
	view_language = new FormControl<number | null>(null);
}

export class MedicalCertificateRequestFormModel implements IMedicalCertificateRequestForm {
	id: number | null;
	certificate_name: any | null;
	patient_id: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	visit_uuid: string | null;
	visit_number: number | null;
	date_of_writing: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	professional_number: string | null;
	visit_date: string | null;
	diagnosis_disease: string | null;
	diagnosis_disease_local: string | null;
	surgery_details_local: string | null;
	surgery_details: string | null;
	examination_service: number | null;
	examination_service_date: string | null;
	admitted: number | null;
	admitted_days: number | null;
	admit_date_range?: string | any | null;
	break_date_range?: string | any | null;
	admitted_from: string | null;
	admitted_to: string | null;
	break_details: number | null;
	break_days: number | null;
	break_from: string | null;
	break_to: string | null;
	other: number | null;
	other_details: string | null;
	other_details_local: string | null;
	time: string | null;
	admission_number: string | null;
	admission_id: number | null;
	view_language: number | null;

	static mapFromViewModel(viewData: MedicalCertificateRequestViewModel): MedicalCertificateRequestFormModel {
		let formData = new MedicalCertificateRequestFormModel();
		formData.id = viewData.id;
		formData.certificate_name = viewData.certificate_name?.id;
		formData.patient_id = viewData.patient_id;
		formData.patient_name = viewData.patient_name;
		formData.patient_name_local = viewData.patient_name_local;
		formData.visit_uuid = viewData.visit_uuid;
		formData.visit_number = viewData.visit_number;
		formData.date_of_writing = viewData.date_of_writing;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_name_local = viewData.doctor_name_local;
		formData.professional_number = viewData.professional_number;
		formData.visit_date = viewData.visit_date;
		formData.diagnosis_disease = viewData.diagnosis_disease;
		formData.diagnosis_disease_local = viewData.diagnosis_disease_local;
		formData.surgery_details_local = viewData.surgery_details_local;
		formData.surgery_details = viewData.surgery_details;
		formData.examination_service = viewData.examination_service;
		formData.examination_service_date = viewData.examination_service_date;
		formData.admitted = viewData.admitted;
		formData.admitted_days = viewData.admitted_days;
		formData.admitted_from = viewData.admitted_from;
		formData.admitted_to = viewData.admitted_to;
		formData.admit_date_range = {
			begin: parseDate(formData.admitted_from as any, "DD-MM-YYYY", "YYYY-MM-DD"),
			end: parseDate(formData.admitted_to as any, "DD-MM-YYYY", "YYYY-MM-DD")
		};
		formData.break_details = viewData.break_details;
		formData.break_days = viewData.break_days;
		formData.break_from = viewData.break_from;
		formData.break_to = viewData.break_to;
		formData.break_date_range = {
			begin: parseDate(formData.break_from as any, "DD-MM-YYYY", "YYYY-MM-DD"),
			end: parseDate(formData.break_to as any, "DD-MM-YYYY", "YYYY-MM-DD")
		};
		formData.other = viewData.other;
		formData.other_details = viewData.other_details;
		formData.other_details_local = viewData.other_details_local;
		formData.admission_number = viewData.admission_number;
		formData.admission_id = viewData.admission_id;
		formData.time = formatDateTime(formData.examination_service_date as string, "hh:mm A");
		formData.view_language = viewData.view_language;
		return formData;
	}
}

interface IMedicalCertificateRequestFiveForm {
	id: FormControl<number | null> | number | null;
	certificate_name: FormControl<number | null> | number | null;
	visit_uuid: FormControl<string | null> | string | null;
	visit_number: FormControl<number | null> | number | null;
	patient_uuid: FormControl<string | null> | string | null;
	identification_card_number: FormControl<string | null> | string | null;
	patient_name: FormControl<string | null> | string | null;
	patient_name_local: FormControl<string | null> | string | null;
	address: FormControl<string | null> | string | null;
	address_local: FormControl<string | null> | string | null;
	chronic_disease: FormControl<boolean | number | null> | boolean | number | null;
	chronic_disease_details: FormControl<string | null> | string | null;
	chronic_disease_details_local: FormControl<string | null> | string | null;
	accident_and_surgery: FormControl<boolean | number | null> | boolean | number | null;
	accident_and_surgery_details: FormControl<string | null> | string | null;
	accident_and_surgery_details_local: FormControl<string | null> | string | null;
	hospitalization: FormControl<boolean | number | null> | boolean | number | null;
	hospitalization_details: FormControl<string | null> | string | null;
	hospitalization_details_local: FormControl<string | null> | string | null;
	other_medical_history: FormControl<boolean | number | null> | boolean | number | null;
	other_medical_history_details: FormControl<string | null> | string | null;
	other_medical_history_details_local: FormControl<string | null> | string | null;
	lasted_weight: FormControl<number | null> | number | null;
	lasted_height: FormControl<number | null> | number | null;
	lasted_blood_pressure_systolic: FormControl<number | null> | number | null;
	lasted_blood_pressure_diastolic: FormControl<number | null> | number | null;
	lasted_heart_rate: FormControl<number | null> | number | null;
	general_physical_condition: FormControl<boolean | number | null> | boolean | number | null;
	general_physical_condition_details: FormControl<string | null> | string | null;
	general_physical_condition_details_local: FormControl<string | null> | string | null;
	on_patient_date: FormControl<string | null> | string | null;
	doctor_uuid: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	doctor_name_local: FormControl<string | null> | string | null;
	professional_number: FormControl<string | null> | string | null;
	examination_location: FormControl<string | null> | string | null;
	examination_location_local: FormControl<string | null> | string | null;
	other_remark: FormControl<string | null> | string | null;
	other_remark_local: FormControl<string | null> | string | null;
	doctor_opinion_and_advice_summary: FormControl<string | null> | string | null;
	doctor_opinion_and_advice_summary_local: FormControl<string | null> | string | null;
	on_doctor_date: FormControl<string | null> | string | null;
	on_doctor_date2: FormControl<string | null> | string | null;
	admission_number: FormControl<string | null> | string | null;
	admission_id: FormControl<number | null> | number | null;
	view_language: FormControl<number | null> | number | null;
}

export class MedicalCertificateRequestFiveForm implements IMedicalCertificateRequestFiveForm {
	id = new FormControl<number | null>(null);
	certificate_name = new FormControl<number | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	visit_number = new FormControl<number | null>(null);
	patient_uuid = new FormControl<string | null>(null);
	identification_card_number = new FormControl<string | null>(null);
	patient_name = new FormControl<string | null>(null);
	patient_name_local = new FormControl<string | null>(null);
	address = new FormControl<string | null>(null);
	address_local = new FormControl<string | null>(null);
	chronic_disease = new FormControl<boolean | number | null>(null);
	chronic_disease_details = new FormControl<string | null>(null);
	chronic_disease_details_local = new FormControl<string | null>(null);
	accident_and_surgery = new FormControl<boolean | number | null>(null);
	accident_and_surgery_details = new FormControl<string | null>(null);
	accident_and_surgery_details_local = new FormControl<string | null>(null);
	hospitalization = new FormControl<boolean | number | null>(null);
	hospitalization_details = new FormControl<string | null>(null);
	hospitalization_details_local = new FormControl<string | null>(null);
	other_medical_history = new FormControl<boolean | number | null>(null);
	other_medical_history_details = new FormControl<string | null>(null);
	other_medical_history_details_local = new FormControl<string | null>(null);
	lasted_weight = new FormControl<number | null>(null);
	lasted_height = new FormControl<number | null>(null);
	lasted_blood_pressure_systolic = new FormControl<number | null>(null);
	lasted_blood_pressure_diastolic = new FormControl<number | null>(null);
	lasted_heart_rate = new FormControl<number | null>(null);
	general_physical_condition = new FormControl<boolean | number | null>(null);
	general_physical_condition_details = new FormControl<string | null>(null);
	general_physical_condition_details_local = new FormControl<string | null>(null);
	on_patient_date = new FormControl<string | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
	doctor_name_local = new FormControl<string | null>(null);
	professional_number = new FormControl<string | null>(null);
	examination_location = new FormControl<string | null>(null);
	examination_location_local = new FormControl<string | null>(null);
	other_remark = new FormControl<string | null>(null);
	other_remark_local = new FormControl<string | null>(null);
	doctor_opinion_and_advice_summary = new FormControl<string | null>(null);
	doctor_opinion_and_advice_summary_local = new FormControl<string | null>(null);
	on_doctor_date = new FormControl<string | null>(null);
	on_doctor_date2 = new FormControl<string | null>(null);
	admission_number = new FormControl<string | null>(null);
	admission_id = new FormControl<number | null>(null);
	view_language = new FormControl<number | null>(null);
}

export class MedicalCertificateRequestFiveFormModel implements IMedicalCertificateRequestFiveForm {
	id: number | null;
	certificate_name: any | null;
	visit_uuid: string | null;
	visit_number: number | null;
	patient_uuid: string | null;
	identification_card_number: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	address: string | null;
	address_local: string | null;
	chronic_disease: boolean | number | null;
	chronic_disease_details: string | null;
	chronic_disease_details_local: string | null;
	accident_and_surgery: boolean | number | null;
	accident_and_surgery_details: string | null;
	accident_and_surgery_details_local: string | null;
	hospitalization: boolean | number | null;
	hospitalization_details: string | null;
	hospitalization_details_local: string | null;
	other_medical_history: boolean | number | null;
	other_medical_history_details: string | null;
	other_medical_history_details_local: string | null;
	lasted_weight: number | null;
	lasted_height: number | null;
	lasted_blood_pressure_systolic: number | null;
	lasted_blood_pressure_diastolic: number | null;
	lasted_heart_rate: number | null;
	general_physical_condition: boolean | number | null;
	general_physical_condition_details: string | null;
	general_physical_condition_details_local: string | null;
	on_patient_date: string | null;
	doctor_uuid: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	professional_number: string | null;
	examination_location: string | null;
	examination_location_local: string | null;
	other_remark: string | null;
	other_remark_local: string | null;
	doctor_opinion_and_advice_summary: string | null;
	doctor_opinion_and_advice_summary_local: string | null;
	on_doctor_date: string | null;
	on_doctor_date2: string | null;
	admission_number: string | null;
	admission_id: number | null;
	view_language: number | null;

	static mapFromViewModel(viewData: MedicalCertificateRequestFiveViewModel): MedicalCertificateRequestFiveFormModel {
		let formData = new MedicalCertificateRequestFiveFormModel();
		formData.id = viewData.id;
		formData.certificate_name = viewData.certificate_name?.id;
		formData.visit_uuid = viewData.visit_uuid;
		formData.visit_number = viewData.visit_number;
		formData.patient_uuid = viewData.patient_uuid;
		formData.identification_card_number = viewData.identification_card_number;
		formData.patient_name = viewData.patient_name;
		formData.patient_name_local = viewData.patient_name_local;
		formData.address = viewData.address;
		formData.address_local = viewData.address_local;
		formData.chronic_disease = viewData.chronic_disease === 1;
		formData.chronic_disease_details = viewData.chronic_disease_details;
		formData.chronic_disease_details_local = viewData.chronic_disease_details_local;
		formData.accident_and_surgery = viewData.accident_and_surgery === 1;
		formData.accident_and_surgery_details = viewData.accident_and_surgery_details;
		formData.accident_and_surgery_details_local = viewData.accident_and_surgery_details_local;
		formData.hospitalization = viewData.hospitalization === 1;
		formData.hospitalization_details = viewData.hospitalization_details;
		formData.hospitalization_details_local = viewData.hospitalization_details_local;
		formData.other_medical_history = viewData.other_medical_history === 1;
		formData.other_medical_history_details = viewData.other_medical_history_details;
		formData.other_medical_history_details_local = viewData.other_medical_history_details_local;
		formData.lasted_weight = viewData.lasted_weight;
		formData.lasted_height = viewData.lasted_height;
		formData.lasted_blood_pressure_systolic = viewData.lasted_blood_pressure_systolic;
		formData.lasted_blood_pressure_diastolic = viewData.lasted_blood_pressure_diastolic;
		formData.lasted_heart_rate = viewData.lasted_heart_rate;
		formData.general_physical_condition = viewData.general_physical_condition === 1;
		formData.general_physical_condition_details = viewData.general_physical_condition_details;
		formData.general_physical_condition_details_local = viewData.general_physical_condition_details_local;
		formData.on_patient_date = viewData.on_patient_date
			? parseDate(viewData.on_patient_date, "DD-MM-YYYY", "YYYY-MM-DD")
			: null;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_name_local = viewData.doctor_name_local;
		formData.professional_number = viewData.professional_number;
		formData.examination_location = viewData.examination_location;
		formData.examination_location_local = viewData.examination_location_local;
		formData.other_remark = viewData.other_remark;
		formData.other_remark_local = viewData.other_remark_local;
		formData.doctor_opinion_and_advice_summary = viewData.doctor_opinion_and_advice_summary;
		formData.doctor_opinion_and_advice_summary_local = viewData.doctor_opinion_and_advice_summary_local;
		formData.admission_number = viewData.admission_number;
		formData.admission_id = viewData.admission_id;
		formData.on_doctor_date = viewData.on_doctor_date
			? parseDate(viewData.on_doctor_date, "DD-MM-YYYY", "YYYY-MM-DD")
			: null;
		formData.on_doctor_date2 = viewData.on_doctor_date2
			? parseDate(viewData.on_doctor_date2, "DD-MM-YYYY", "YYYY-MM-DD")
			: null;
		formData.view_language = viewData.view_language;
		return formData;
	}
}

interface IMedicalCertificateAcConditionedRequest {
	id: FormControl<number | null> | number | null;
	certificate_name: FormControl<number | null> | number | null;
	employee_id: FormControl<number | null> | number | null;
	visit_uuid: FormControl<string | null> | string | null;
	is_employee: FormControl<number | null> | number | null;
	is_contractor: FormControl<number | null> | number | null;
	affiliated_company: FormControl<string | null> | string | null;
	affiliated_company_local: FormControl<string | null> | string | null;
	visit_date: FormControl<string | null> | string | null;
	weight: FormControl<number | null> | number | null;
	height: FormControl<number | null> | number | null;
	bmi: FormControl<number | null> | number | null;
	blood_pressure_systolic1: FormControl<number | null> | number | null;
	blood_pressure_diastolic1: FormControl<number | null> | number | null;
	blood_pressure_systolic2: FormControl<number | null> | number | null;
	blood_pressure_diastolic2: FormControl<number | null> | number | null;
	heart_rate: FormControl<number | null> | number | null;
	respiratory_heart_condition: FormControl<number | null> | number | null;
	coronary_heart_disease: FormControl<number | null> | number | null;
	other_abnormalities: FormControl<number | null> | number | null;
	health_checkup: FormControl<number | null> | number | null;
	cbc: FormControl<number | null> | number | null;
	chest_xray: FormControl<number | null> | number | null;
	spironmetry: FormControl<number | null> | number | null;
	ekg: FormControl<number | null> | number | null;
	coronary_heart_disease_details: FormControl<string | null> | string | null;
	coronary_heart_disease_details_local: FormControl<string | null> | string | null;
	other_abnormalities_details: FormControl<string | null> | string | null;
	other_abnormalities_details_local: FormControl<string | null> | string | null;
	health_checkup_details: FormControl<string | null> | string | null;
	health_checkup_details_local: FormControl<string | null> | string | null;
	cbc_details: FormControl<string | null> | string | null;
	cbc_details_local: FormControl<string | null> | string | null;
	chest_xray_details: FormControl<string | null> | string | null;
	chest_xray_details_local: FormControl<string | null> | string | null;
	spironmetry_details: FormControl<string | null> | string | null;
	spironmetry_details_local: FormControl<string | null> | string | null;
	ekg_details: FormControl<string | null> | string | null;
	ekg_details_local: FormControl<string | null> | string | null;
	other_note: FormControl<string | null> | string | null;
	other_note_local: FormControl<string | null> | string | null;
	risk_factor_air_condition: FormControl<number | null> | number | null;
	risk_factor_poor_ventilation: FormControl<number | null> | number | null;
	prohibit_poor_ventilation: FormControl<number | null> | number | null;
	risk_factor_poor_ventilation_details: FormControl<number | null> | number | null;
	risk_factor_poor_ventilation_details_local: FormControl<number | null> | number | null;
	prohibit_poor_ventilation_details: FormControl<number | null> | number | null;
	prohibit_poor_ventilation_details_local: FormControl<string | null> | string | null;
	doctor_uuid: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	doctor_name_local: FormControl<string | null> | string | null;
	professional_number: FormControl<string | null> | string | null;
	patient_uuid: FormControl<string | null> | string | null;
	patient_name: FormControl<string | null> | string | null;
	patient_name_local: FormControl<string | null> | string | null;
	asthma_epilepsy_other_heart_disease_history: FormControl<number | null> | number | null;
	asthma_epilepsy_other_heart_disease_history_details: FormControl<string | null> | string | null;
	asthma_epilepsy_other_heart_disease_history_details_local: FormControl<string | null> | string | null;
	no_asthma_epilepsy_heart_disease_history: FormControl<number | null> | number | null;
	no_asthma_epilepsy_heart_disease_history_details: FormControl<string | null> | string | null;
	no_asthma_epilepsy_heart_disease_history_details_local: FormControl<string | null> | string | null;
	admission_number: FormControl<string | null> | string | null;
	admission_id: FormControl<number | null> | number | null;
}

export class MedicalCertificateAcConditionedRequestForm implements IMedicalCertificateAcConditionedRequest {
	id = new FormControl<number | null>(null);
	certificate_name = new FormControl<number | null>(null);
	employee_id = new FormControl<number | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	is_employee = new FormControl<number | null>(null);
	is_contractor = new FormControl<number | null>(null);
	affiliated_company = new FormControl<string | null>(null);
	affiliated_company_local = new FormControl<string | null>(null);
	visit_date = new FormControl<string | null>(null);
	weight = new FormControl<number | null>(null);
	height = new FormControl<number | null>(null);
	bmi = new FormControl<number | null>(null);
	blood_pressure_systolic1 = new FormControl<number | null>(null);
	blood_pressure_diastolic1 = new FormControl<number | null>(null);
	blood_pressure_systolic2 = new FormControl<number | null>(null);
	blood_pressure_diastolic2 = new FormControl<number | null>(null);
	heart_rate = new FormControl<number | null>(null);
	respiratory_heart_condition = new FormControl<number | null>(null);
	coronary_heart_disease = new FormControl<number | null>(null);
	other_abnormalities = new FormControl<number | null>(null);
	health_checkup = new FormControl<number | null>(null);
	cbc = new FormControl<number | null>(null);
	chest_xray = new FormControl<number | null>(null);
	spironmetry = new FormControl<number | null>(null);
	ekg = new FormControl<number | null>(null);
	coronary_heart_disease_details = new FormControl<string | null>(null);
	coronary_heart_disease_details_local = new FormControl<string | null>(null);
	other_abnormalities_details = new FormControl<string | null>(null);
	other_abnormalities_details_local = new FormControl<string | null>(null);
	health_checkup_details = new FormControl<string | null>(null);
	health_checkup_details_local = new FormControl<string | null>(null);
	cbc_details = new FormControl<string | null>(null);
	cbc_details_local = new FormControl<string | null>(null);
	chest_xray_details = new FormControl<string | null>(null);
	chest_xray_details_local = new FormControl<string | null>(null);
	spironmetry_details = new FormControl<string | null>(null);
	spironmetry_details_local = new FormControl<string | null>(null);
	ekg_details = new FormControl<string | null>(null);
	ekg_details_local = new FormControl<string | null>(null);
	other_note = new FormControl<string | null>(null);
	other_note_local = new FormControl<string | null>(null);
	risk_factor_air_condition = new FormControl<number | null>(null);
	risk_factor_poor_ventilation = new FormControl<number | null>(null);
	prohibit_poor_ventilation = new FormControl<number | null>(null);
	risk_factor_poor_ventilation_details = new FormControl<number | null>(null);
	risk_factor_poor_ventilation_details_local = new FormControl<number | null>(null);
	prohibit_poor_ventilation_details = new FormControl<number | null>(null);
	prohibit_poor_ventilation_details_local = new FormControl<string | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
	doctor_name_local = new FormControl<string | null>(null);
	professional_number = new FormControl<string | null>(null);
	patient_uuid = new FormControl<string | null>(null);
	patient_name = new FormControl<string | null>(null);
	patient_name_local = new FormControl<string | null>(null);
	asthma_epilepsy_other_heart_disease_history = new FormControl<number | null>(null);
	asthma_epilepsy_other_heart_disease_history_details = new FormControl<string | null>(null);
	asthma_epilepsy_other_heart_disease_history_details_local = new FormControl<string | null>(null);
	no_asthma_epilepsy_heart_disease_history = new FormControl<number | null>(null);
	no_asthma_epilepsy_heart_disease_history_details = new FormControl<string | null>(null);
	no_asthma_epilepsy_heart_disease_history_details_local = new FormControl<string | null>(null);
	admission_number = new FormControl<string | null>(null);
	admission_id = new FormControl<number | null>(null);
}

export class MedicalCertificateAcConditionedRequestFormModel implements IMedicalCertificateAcConditionedRequest {
	id: number | null;
	certificate_name: any | null;
	employee_id: number | null;
	visit_uuid: string | null;
	is_employee: number | null;
	is_contractor: number | null;
	affiliated_company: string | null;
	affiliated_company_local: string | null;
	visit_date: string | null;
	weight: number | null;
	height: number | null;
	bmi: number | null;
	blood_pressure_systolic1: number | null;
	blood_pressure_diastolic1: number | null;
	blood_pressure_systolic2: number | null;
	blood_pressure_diastolic2: number | null;
	heart_rate: number | null;
	respiratory_heart_condition: number | null;
	coronary_heart_disease: number | null;
	other_abnormalities: number | null;
	health_checkup: number | null;
	cbc: number | null;
	chest_xray: number | null;
	spironmetry: number | null;
	ekg: number | null;
	coronary_heart_disease_details: string | null;
	coronary_heart_disease_details_local: string | null;
	other_abnormalities_details: string | null;
	other_abnormalities_details_local: string | null;
	health_checkup_details: string | null;
	health_checkup_details_local: string | null;
	cbc_details: string | null;
	cbc_details_local: string | null;
	chest_xray_details: string | null;
	chest_xray_details_local: string | null;
	spironmetry_details: string | null;
	spironmetry_details_local: string | null;
	ekg_details: string | null;
	ekg_details_local: string | null;
	other_note: string | null;
	other_note_local: string | null;
	risk_factor_air_condition: number | null;
	risk_factor_poor_ventilation: number | null;
	prohibit_poor_ventilation: number | null;
	risk_factor_poor_ventilation_details: number | null;
	risk_factor_poor_ventilation_details_local: number | null;
	prohibit_poor_ventilation_details: number | null;
	prohibit_poor_ventilation_details_local: string | null;
	doctor_uuid: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	professional_number: string | null;
	patient_uuid: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	asthma_epilepsy_other_heart_disease_history: number | null;
	asthma_epilepsy_other_heart_disease_history_details: string | null;
	asthma_epilepsy_other_heart_disease_history_details_local: string | null;
	no_asthma_epilepsy_heart_disease_history: number | null;
	no_asthma_epilepsy_heart_disease_history_details: string | null;
	no_asthma_epilepsy_heart_disease_history_details_local: string | null;
	view_language: any;
	admission_number: string | null;
	admission_id: number | null;

	static mapFromViewModel(
		viewData: MedicalCertificateAcConditionedRequestViewModel
	): MedicalCertificateAcConditionedRequestFormModel {
		let formData = new MedicalCertificateAcConditionedRequestFormModel();
		formData.id = viewData.id;
		formData.employee_id = viewData.employee_id;
		formData.visit_uuid = viewData.visit_uuid;
		formData.is_employee = viewData.is_employee;
		formData.is_contractor = viewData.is_contractor;
		formData.affiliated_company = viewData.affiliated_company;
		formData.affiliated_company_local = viewData.affiliated_company_local;
		formData.visit_date = moment(viewData.visit_date).isValid()
			? moment(viewData.visit_date, "DD-MM-YYYY").format()
			: null;
		formData.weight = viewData.weight;
		formData.height = viewData.height;
		formData.bmi = viewData.bmi;
		formData.blood_pressure_systolic1 = viewData.blood_pressure_systolic1;
		formData.blood_pressure_diastolic1 = viewData.blood_pressure_diastolic1;
		formData.blood_pressure_systolic2 = viewData.blood_pressure_systolic2;
		formData.blood_pressure_diastolic2 = viewData.blood_pressure_diastolic2;
		formData.heart_rate = viewData.heart_rate;
		formData.respiratory_heart_condition = viewData.respiratory_heart_condition;
		formData.coronary_heart_disease = viewData.coronary_heart_disease;
		formData.other_abnormalities = viewData.other_abnormalities;
		formData.health_checkup = viewData.health_checkup;
		formData.cbc = viewData.cbc;
		formData.chest_xray = viewData.chest_xray;
		formData.spironmetry = viewData.spironmetry;
		formData.ekg = viewData.ekg;
		formData.coronary_heart_disease_details = viewData.coronary_heart_disease_details;
		formData.coronary_heart_disease_details_local = viewData.coronary_heart_disease_details_local;
		formData.other_abnormalities_details = viewData.other_abnormalities_details;
		formData.other_abnormalities_details_local = viewData.other_abnormalities_details_local;
		formData.health_checkup_details = viewData.health_checkup_details;
		formData.health_checkup_details_local = viewData.health_checkup_details_local;
		formData.cbc_details = viewData.cbc_details;
		formData.cbc_details_local = viewData.cbc_details_local;
		formData.chest_xray_details = viewData.chest_xray_details;
		formData.chest_xray_details_local = viewData.chest_xray_details_local;
		formData.spironmetry_details = viewData.spironmetry_details;
		formData.spironmetry_details_local = viewData.spironmetry_details_local;
		formData.ekg_details = viewData.ekg_details;
		formData.ekg_details_local = viewData.ekg_details_local;
		formData.other_note = viewData.other_note;
		formData.other_note_local = viewData.other_note_local;
		formData.risk_factor_air_condition = viewData.risk_factor_air_condition;
		formData.risk_factor_poor_ventilation = viewData.risk_factor_poor_ventilation;
		formData.prohibit_poor_ventilation = viewData.prohibit_poor_ventilation;
		formData.risk_factor_poor_ventilation_details = viewData.risk_factor_poor_ventilation_details;
		formData.risk_factor_poor_ventilation_details_local = viewData.risk_factor_poor_ventilation_details_local;
		formData.prohibit_poor_ventilation_details = viewData.prohibit_poor_ventilation_details;
		formData.prohibit_poor_ventilation_details_local = viewData.prohibit_poor_ventilation_details_local;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_name_local = viewData.doctor_name_local;
		formData.professional_number = viewData.professional_number;
		formData.patient_uuid = viewData.patient_uuid;
		formData.patient_name = viewData.patient_name;
		formData.patient_name_local = viewData.patient_name_local;
		formData.asthma_epilepsy_other_heart_disease_history = viewData.asthma_epilepsy_other_heart_disease_history;
		formData.asthma_epilepsy_other_heart_disease_history_details =
			viewData.asthma_epilepsy_other_heart_disease_history_details;
		formData.asthma_epilepsy_other_heart_disease_history_details_local =
			viewData.asthma_epilepsy_other_heart_disease_history_details_local;
		formData.no_asthma_epilepsy_heart_disease_history = viewData.no_asthma_epilepsy_heart_disease_history;
		formData.no_asthma_epilepsy_heart_disease_history_details =
			viewData.no_asthma_epilepsy_heart_disease_history_details;
		formData.no_asthma_epilepsy_heart_disease_history_details_local =
			viewData.no_asthma_epilepsy_heart_disease_history_details_local;

		formData.admission_number = viewData.admission_number;
		formData.admission_id = viewData.admission_id;
		return formData;
	}
}

interface IDeclarationCertificateRequest {
	id: FormControl<number | null> | number | null;
	visit_uuid: FormControl<string | null> | string | null;
	surgery: FormControl<number | null> | number | null;
	procedure_option: FormControl<number | null> | number | null;
	diagnosis: FormControl<number | null> | number | null;
	immediate_pain_relief: FormControl<number | null> | number | null;
	intubation_ventilator: FormControl<number | null> | number | null;
	saline_blood: FormControl<number | null> | number | null;
	life_support: FormControl<number | null> | number | null;
	pierce_throat: FormControl<number | null> | number | null;
	dialysis: FormControl<number | null> | number | null;
	blood_pressure_heart_contraction_medication: FormControl<number | null> | number | null;
	age: FormControl<number | null> | number | null;
	has_identification_number: FormControl<number | null> | number | null;
	sign_name: FormControl<number | null> | number | null;
	surgery_details_local: FormControl<string | null> | string | null;
	procedure_details_local: FormControl<string | null> | string | null;
	diagnosis_details_local: FormControl<string | null> | string | null;
	other_intention_local: FormControl<string | null> | string | null;
	patient_name: FormControl<string | null> | string | null;
	patient_name_local: FormControl<string | null> | string | null;
	other_identification_number: FormControl<string | null> | string | null;
	other_identification_number_local: FormControl<string | null> | string | null;
	identification_card_number: FormControl<string | null> | string | null;
	identification_card_number_local: FormControl<string | null> | string | null;
	affiliation: FormControl<string | null> | string | null;
	affiliation_local: FormControl<string | null> | string | null;
	admission_number: FormControl<string | null> | string | null;
	admission_id: FormControl<number | null> | number | null;
	view_language: FormControl<number | null> | number | null;
}

export class DeclarationCertificateRequestForm implements IDeclarationCertificateRequest {
	id = new FormControl<number | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	surgery = new FormControl<number | null>(null);
	procedure_option = new FormControl<number | null>(null);
	diagnosis = new FormControl<number | null>(null);
	immediate_pain_relief = new FormControl<number | null>(null);
	intubation_ventilator = new FormControl<number | null>(null);
	saline_blood = new FormControl<number | null>(null);
	life_support = new FormControl<number | null>(null);
	pierce_throat = new FormControl<number | null>(null);
	dialysis = new FormControl<number | null>(null);
	blood_pressure_heart_contraction_medication = new FormControl<number | null>(null);
	age = new FormControl<number | null>(null);
	has_identification_number = new FormControl<number | null>(null);
	sign_name = new FormControl<number | null>(null);
	surgery_details_local = new FormControl<string | null>(null);
	procedure_details_local = new FormControl<string | null>(null);
	diagnosis_details_local = new FormControl<string | null>(null);
	other_intention_local = new FormControl<string | null>(null);
	patient_name = new FormControl<string | null>(null);
	patient_name_local = new FormControl<string | null>(null);
	other_identification_number = new FormControl<string | null>(null);
	other_identification_number_local = new FormControl<string | null>(null);
	identification_card_number = new FormControl<string | null>(null);
	identification_card_number_local = new FormControl<string | null>(null);
	affiliation = new FormControl<string | null>(null);
	affiliation_local = new FormControl<string | null>(null);
	admission_number = new FormControl<string | null>(null);
	admission_id = new FormControl<number | null>(null);
	view_language = new FormControl<number | null>(null);
}

export class DeclarationCertificateRequestFormModel implements IDeclarationCertificateRequest {
	id: number | null;
	visit_uuid: string | null;
	surgery: number | null;
	procedure_option: number | null;
	diagnosis: number | null;
	immediate_pain_relief: number | null;
	intubation_ventilator: number | null;
	saline_blood: number | null;
	life_support: number | null;
	pierce_throat: number | null;
	dialysis: number | null;
	blood_pressure_heart_contraction_medication: number | null;
	age: number | null;
	has_identification_number: number | null;
	sign_name: number | null;
	surgery_details_local: string | null;
	procedure_details_local: string | null;
	diagnosis_details_local: string | null;
	other_intention_local: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	other_identification_number: string | null;
	other_identification_number_local: string | null;
	identification_card_number: string | null;
	identification_card_number_local: string | null;
	affiliation: string | null;
	affiliation_local: string | null;
	admission_number: string | null;
	admission_id: number | null;
	view_language: number | null;

	static mapFromViewModel(viewData: DeclarationCertificateRequestViewModel): DeclarationCertificateRequestFormModel {
		let formData = new DeclarationCertificateRequestFormModel();
		formData.id = viewData.id;
		formData.visit_uuid = viewData.visit_uuid;
		formData.surgery = viewData.surgery;
		formData.procedure_option = viewData.procedure_option;
		formData.diagnosis = viewData.diagnosis;
		formData.immediate_pain_relief = viewData.immediate_pain_relief;
		formData.intubation_ventilator = viewData.intubation_ventilator;
		formData.saline_blood = viewData.saline_blood;
		formData.life_support = viewData.life_support;
		formData.pierce_throat = viewData.pierce_throat;
		formData.dialysis = viewData.dialysis;
		formData.blood_pressure_heart_contraction_medication = viewData.blood_pressure_heart_contraction_medication;
		formData.age = viewData.age;
		formData.has_identification_number = viewData.has_identification_number;
		formData.sign_name = viewData.sign_name;
		formData.surgery_details_local = viewData.surgery_details_local;
		formData.procedure_details_local = viewData.procedure_details_local;
		formData.diagnosis_details_local = viewData.diagnosis_details_local;
		formData.other_intention_local = viewData.other_intention_local;
		formData.patient_name = viewData.patient_name;
		formData.patient_name_local = viewData.patient_name_local;
		formData.other_identification_number = viewData.other_identification_number;
		formData.other_identification_number_local = viewData.other_identification_number_local;
		formData.identification_card_number = viewData.identification_card_number;
		formData.identification_card_number_local = viewData.identification_card_number_local;
		formData.affiliation = viewData.affiliation;
		formData.affiliation_local = viewData.affiliation_local;
		formData.admission_number = viewData.admission_number;
		formData.admission_id = viewData.admission_id;
		formData.view_language = viewData.view_language;

		return formData;
	}
}

interface IMedicalCertificateDriverLicenseRequest {
	id: FormControl<number | null> | number | null;
	certificate_name: FormControl<number | null> | number | null;
	other_history_hospital: FormControl<number | null> | number | null;
	other_history_hospital_details: FormControl<string | null> | string | null;
	visit_uuid: FormControl<string | null> | string | null;
	book_number: FormControl<string | null> | string | null;
	number: FormControl<string | null> | string | null;
	patient_uuid: FormControl<string | null> | string | null;
	patient_name: FormControl<string | null> | string | null;
	patient_name_local: FormControl<string | null> | string | null;
	identification_card_number: FormControl<string | null> | string | null;
	patient_address: FormControl<string | null> | string | null;
	patient_address_local: FormControl<string | null> | string | null;
	chronic_disease: FormControl<number | null> | number | null;
	chronic_disease_details: FormControl<string | null> | string | null;
	chronic_disease_details_local: FormControl<string | null> | string | null;
	accident_and_surgery: FormControl<number | null> | number | null;
	accident_and_surgery_details: FormControl<string | null> | string | null;
	accident_and_surgery_details_local: FormControl<string | null> | string | null;
	epilepsy: FormControl<number | null> | number | null;
	epilepsy_details: FormControl<string | null> | string | null;
	epilepsy_details_local: FormControl<string | null> | string | null;
	other_history: FormControl<string | null> | string | null;
	other_history_local: FormControl<string | null> | string | null;
	examination_location: FormControl<string | null> | string | null;
	examination_location_local: FormControl<string | null> | string | null;
	doctor_uuid: FormControl<string | null> | string | null;
	doctor_name: FormControl<string | null> | string | null;
	doctor_name_local: FormControl<string | null> | string | null;
	professional_number: FormControl<string | null> | string | null;
	medical_practice_place: FormControl<string | null> | string | null;
	medical_practice_place_local: FormControl<string | null> | string | null;
	doctor_address: FormControl<string | null> | string | null;
	doctor_address_local: FormControl<string | null> | string | null;
	on_current_date: FormControl<string | null> | string | null;
	visit_date: FormControl<string | null> | string | null;
	weight: FormControl<number | null> | number | null;
	height: FormControl<number | null> | number | null;
	blood_pressure_systolic: FormControl<number | null> | number | null;
	blood_pressure_diastolic: FormControl<number | null> | number | null;
	heart_rate: FormControl<number | null> | number | null;
	general_physical_condition: FormControl<number | null> | number | null;
	general_physical_condition_details: FormControl<string | null> | string | null;
	general_physical_condition_details_local: FormControl<string | null> | string | null;
	other_disease: FormControl<string | null> | string | null;
	other_disease_local: FormControl<string | null> | string | null;
	doctor_summary: FormControl<string | null> | string | null;
	doctor_summary_local: FormControl<string | null> | string | null;
	view_language: FormControl<number | null> | number | null;
	admission_number: FormControl<string | null> | string | null;
	admission_id: FormControl<number | null> | number | null;
}

export class MedicalCertificateDriverLicenseForm implements IMedicalCertificateDriverLicenseRequest {
	id = new FormControl<number | null>(null);
	certificate_name = new FormControl<number | null>(null);
	other_history_hospital = new FormControl<number | null>(null);
	other_history_hospital_details = new FormControl<string | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	book_number = new FormControl<string | null>(null);
	number = new FormControl<string | null>(null);
	patient_uuid = new FormControl<string | null>(null);
	patient_name = new FormControl<string | null>(null);
	patient_name_local = new FormControl<string | null>(null);
	identification_card_number = new FormControl<string | null>(null);
	patient_address = new FormControl<string | null>(null);
	patient_address_local = new FormControl<string | null>(null);
	chronic_disease = new FormControl<number | null>(null);
	chronic_disease_details = new FormControl<string | null>(null);
	chronic_disease_details_local = new FormControl<string | null>(null);
	accident_and_surgery = new FormControl<number | null>(null);
	accident_and_surgery_details = new FormControl<string | null>(null);
	accident_and_surgery_details_local = new FormControl<string | null>(null);
	epilepsy = new FormControl<number | null>(null);
	epilepsy_details = new FormControl<string | null>(null);
	epilepsy_details_local = new FormControl<string | null>(null);
	other_history = new FormControl<string | null>(null);
	other_history_local = new FormControl<string | null>(null);
	examination_location = new FormControl<string | null>(null);
	examination_location_local = new FormControl<string | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	doctor_name = new FormControl<string | null>(null);
	doctor_name_local = new FormControl<string | null>(null);
	professional_number = new FormControl<string | null>(null);
	medical_practice_place = new FormControl<string | null>(null);
	medical_practice_place_local = new FormControl<string | null>(null);
	doctor_address = new FormControl<string | null>(null);
	doctor_address_local = new FormControl<string | null>(null);
	on_current_date = new FormControl<string | null>(null);
	visit_date = new FormControl<string | null>(null);
	weight = new FormControl<number | null>(null);
	height = new FormControl<number | null>(null);
	blood_pressure_systolic = new FormControl<number | null>(null);
	blood_pressure_diastolic = new FormControl<number | null>(null);
	heart_rate = new FormControl<number | null>(null);
	general_physical_condition = new FormControl<number | null>(null);
	general_physical_condition_details = new FormControl<string | null>(null);
	general_physical_condition_details_local = new FormControl<string | null>(null);
	other_disease = new FormControl<string | null>(null);
	other_disease_local = new FormControl<string | null>(null);
	doctor_summary = new FormControl<string | null>(null);
	doctor_summary_local = new FormControl<string | null>(null);
	view_language = new FormControl<number | null>(null);
	admission_number = new FormControl<string | null>(null);
	admission_id = new FormControl<number | null>(null);
}

export class MedicalCertificateDriverLicenseFormModel implements IMedicalCertificateDriverLicenseRequest {
	id: number | null;
	certificate_name: number | null;
	other_history_hospital: number | null;
	other_history_hospital_details: string | null;
	visit_uuid: string | null;
	book_number: string | null;
	number: string | null;
	patient_uuid: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	identification_card_number: string | null;
	patient_address: string | null;
	patient_address_local: string | null;
	chronic_disease: number | null;
	chronic_disease_details: string | null;
	chronic_disease_details_local: string | null;
	accident_and_surgery: number | null;
	accident_and_surgery_details: string | null;
	accident_and_surgery_details_local: string | null;
	epilepsy: number | null;
	epilepsy_details: string | null;
	epilepsy_details_local: string | null;
	other_history: string | null;
	other_history_local: string | null;
	examination_location: string | null;
	examination_location_local: string | null;
	doctor_uuid: string | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	professional_number: string | null;
	medical_practice_place: string | null;
	medical_practice_place_local: string | null;
	doctor_address: string | null;
	doctor_address_local: string | null;
	on_current_date: string | null;
	visit_date: string | null;
	weight: number | null;
	height: number | null;
	blood_pressure_systolic: number | null;
	blood_pressure_diastolic: number | null;
	heart_rate: number | null;
	general_physical_condition: number | null;
	general_physical_condition_details: string | null;
	general_physical_condition_details_local: string | null;
	other_disease: string | null;
	other_disease_local: string | null;
	doctor_summary: string | null;
	doctor_summary_local: string | null;
	view_language: number | null;
	admission_number: string | null;
	admission_id: number | null;

	static mapFromViewModel(
		viewData: MedicalCertificateDriverLicenseViewModel
	): MedicalCertificateDriverLicenseFormModel {
		let formData = new MedicalCertificateDriverLicenseFormModel();
		formData.id = viewData.id;
		formData.visit_uuid = viewData.visit_uuid;
		formData.book_number = viewData.book_number;
		formData.number = viewData.number;
		formData.patient_uuid = viewData.patient_uuid;
		formData.patient_name = viewData.patient_name;
		formData.patient_name_local = viewData.patient_name_local;
		formData.identification_card_number = viewData.identification_card_number;
		formData.patient_address = viewData.patient_address;
		formData.patient_address_local = viewData.patient_address_local;
		formData.chronic_disease = viewData.chronic_disease;
		formData.chronic_disease_details = viewData.chronic_disease_details;
		formData.chronic_disease_details_local = viewData.chronic_disease_details_local;
		formData.accident_and_surgery = viewData.accident_and_surgery;
		formData.accident_and_surgery_details = viewData.accident_and_surgery_details;
		formData.accident_and_surgery_details_local = viewData.accident_and_surgery_details_local;
		formData.epilepsy = viewData.epilepsy;
		formData.epilepsy_details = viewData.epilepsy_details;
		formData.epilepsy_details_local = viewData.epilepsy_details_local;
		formData.other_history = viewData.other_history;
		formData.other_history_local = viewData.other_history_local;
		formData.examination_location = viewData.examination_location;
		formData.examination_location_local = viewData.examination_location_local;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_name_local = viewData.doctor_name_local;
		formData.professional_number = viewData.professional_number;
		formData.medical_practice_place = viewData.medical_practice_place;
		formData.medical_practice_place_local = viewData.medical_practice_place_local;
		formData.doctor_address = viewData.doctor_address;
		formData.doctor_address_local = viewData.doctor_address_local;
		formData.on_current_date = moment(viewData.on_current_date, "DD-MM-YYYY").format();
		formData.visit_date = moment(viewData.visit_date, "DD-MM-YYYY").format();
		formData.weight = viewData.weight;
		formData.height = viewData.height;
		formData.blood_pressure_systolic = viewData.blood_pressure_systolic;
		formData.blood_pressure_diastolic = viewData.blood_pressure_diastolic;
		formData.heart_rate = viewData.heart_rate;
		formData.general_physical_condition = viewData.general_physical_condition;
		formData.general_physical_condition_details = viewData.general_physical_condition_details;
		formData.general_physical_condition_details_local = viewData.general_physical_condition_details_local;
		formData.other_disease = viewData.other_disease;
		formData.other_disease_local = viewData.other_disease_local;
		formData.doctor_summary = viewData.doctor_summary;
		formData.doctor_summary_local = viewData.doctor_summary_local;
		formData.view_language = viewData.view_language;
		formData.other_history_hospital = viewData.other_history_hospital;
		formData.admission_number = viewData.admission_number;
		formData.admission_id = viewData.admission_id;

		return formData;
	}
}

interface IProstheticCertificatesRequest {
	id: FormControl<number | null> | number | null;
	certificate_name: FormControl<number | null> | number | null;
	patient_id: FormControl<string | null> | string | null;
	patient_name: FormControl<string | null> | string | null;
	patient_name_local: FormControl<string | null> | string | null;
	visit_uuid: FormControl<string | null> | string | null;
	visit_number: FormControl<number | null> | number | null;
	doctor_name: FormControl<string | null> | string | null;
	doctor_name_local: FormControl<string | null> | string | null;
	professional_number: FormControl<string | null> | string | null;
	diagnosis_disease: FormControl<string | null> | string | null;
	diagnosis_disease_local: FormControl<string | null> | string | null;
	medication_required: FormControl<number | null> | number | null;
	blood_required: FormControl<number | null> | number | null;
	nutrition_required: FormControl<number | null> | number | null;
	oxygen_required: FormControl<number | null> | number | null;
	prosthetic_organ_required: FormControl<number | null> | number | null;
	lenses_required: FormControl<number | null> | number | null;
	other_required: FormControl<number | null> | number | null;
	other_details: FormControl<string | null> | string | null;
	other_details_local: FormControl<string | null> | string | null;
	lab_examination: FormControl<number | null> | number | null;
	xray_examination: FormControl<number | null> | number | null;
	service_area_a: FormControl<string | null> | string | null;
	service_area_b: FormControl<string | null> | string | null;
	service_area_c: FormControl<string | null> | string | null;
	service_area_d: FormControl<string | null> | string | null;
	service_area_alocal: FormControl<string | null> | string | null;
	service_area_blocal: FormControl<string | null> | string | null;
	service_area_clocal: FormControl<string | null> | string | null;
	service_area_dlocal: FormControl<string | null> | string | null;
	admission_number: FormControl<string | null> | string | null;
	admission_id: FormControl<number | null> | number | null;
	view_language: FormControl<number | null> | number | null;
}

export class ProstheticCertificatesRequestForm implements IProstheticCertificatesRequest {
	id = new FormControl<number | null>(null);
	certificate_name = new FormControl<number | null>(null);
	patient_id = new FormControl<string | null>(null);
	patient_name = new FormControl<string | null>(null);
	patient_name_local = new FormControl<string | null>(null);
	visit_uuid = new FormControl<string | null>(null);
	visit_number = new FormControl<number | null>(null);
	doctor_name = new FormControl<string | null>(null);
	doctor_name_local = new FormControl<string | null>(null);
	professional_number = new FormControl<string | null>(null);
	diagnosis_disease = new FormControl<string | null>(null);
	diagnosis_disease_local = new FormControl<string | null>(null);
	medication_required = new FormControl<number | null>(null);
	blood_required = new FormControl<number | null>(null);
	nutrition_required = new FormControl<number | null>(null);
	oxygen_required = new FormControl<number | null>(null);
	prosthetic_organ_required = new FormControl<number | null>(null);
	lenses_required = new FormControl<number | null>(null);
	other_required = new FormControl<number | null>(null);
	other_details = new FormControl<string | null>(null);
	other_details_local = new FormControl<string | null>(null);
	lab_examination = new FormControl<number | null>(null);
	xray_examination = new FormControl<number | null>(null);
	service_area_a = new FormControl<string | null>(null);
	service_area_b = new FormControl<string | null>(null);
	service_area_c = new FormControl<string | null>(null);
	service_area_d = new FormControl<string | null>(null);
	service_area_alocal = new FormControl<string | null>(null);
	service_area_blocal = new FormControl<string | null>(null);
	service_area_clocal = new FormControl<string | null>(null);
	service_area_dlocal = new FormControl<string | null>(null);
	admission_number = new FormControl<string | null>(null);
	admission_id = new FormControl<number | null>(null);
	view_language = new FormControl<number | null>(null);
}

export class ProstheticCertificatesRequestFormModel implements IProstheticCertificatesRequest {
	id: number | null;
	certificate_name: any | null;
	patient_id: string | null;
	patient_name: string | null;
	patient_name_local: string | null;
	visit_uuid: string | null;
	visit_number: number | null;
	doctor_name: string | null;
	doctor_name_local: string | null;
	professional_number: string | null;
	diagnosis_disease: string | null;
	diagnosis_disease_local: string | null;
	medication_required: number | null;
	blood_required: number | null;
	nutrition_required: number | null;
	oxygen_required: number | null;
	prosthetic_organ_required: number | null;
	lenses_required: number | null;
	other_required: number | null;
	other_details: string | null;
	other_details_local: string | null;
	lab_examination: number | null;
	xray_examination: number | null;
	service_area_a: string | null;
	service_area_b: string | null;
	service_area_c: string | null;
	service_area_d: string | null;
	service_area_alocal: string | null;
	service_area_blocal: string | null;
	service_area_clocal: string | null;
	service_area_dlocal: string | null;
	admission_number: string | null;
	admission_id: number | null;
	view_language: number | null;

	static mapFromViewModel(viewData: ProstheticCertificatesRequestViewModel): ProstheticCertificatesRequestFormModel {
		let formData = new ProstheticCertificatesRequestFormModel();
		formData.id = viewData.id;
		formData.certificate_name = viewData.certificate_name?.id;
		formData.patient_id = viewData.patient_id;
		formData.patient_name = viewData.patient_name;
		formData.patient_name_local = viewData.patient_name_local;
		formData.visit_uuid = viewData.visit_uuid;
		formData.visit_number = viewData.visit_number;
		formData.doctor_name = viewData.doctor_name;
		formData.doctor_name_local = viewData.doctor_name_local;
		formData.professional_number = viewData.professional_number;
		formData.diagnosis_disease = viewData.diagnosis_disease;
		formData.diagnosis_disease_local = viewData.diagnosis_disease_local;
		formData.medication_required = viewData.medication_required;
		formData.blood_required = viewData.blood_required;
		formData.nutrition_required = viewData.nutrition_required;
		formData.oxygen_required = viewData.oxygen_required;
		formData.prosthetic_organ_required = viewData.prosthetic_organ_required;
		formData.lenses_required = viewData.lenses_required;
		formData.other_required = viewData.other_required;
		formData.other_details = viewData.other_details;
		formData.other_details_local = viewData.other_details_local;
		formData.lab_examination = viewData.lab_examination;
		formData.xray_examination = viewData.xray_examination;
		formData.service_area_a = viewData.service_area_a;
		formData.service_area_b = viewData.service_area_b;
		formData.service_area_c = viewData.service_area_c;
		formData.service_area_d = viewData.service_area_d;
		formData.service_area_alocal = viewData.service_area_alocal;
		formData.service_area_blocal = viewData.service_area_blocal;
		formData.service_area_clocal = viewData.service_area_clocal;
		formData.service_area_dlocal = viewData.service_area_dlocal;
		formData.admission_number = viewData.admission_number;
		formData.admission_id = viewData.admission_id;
		return formData;
	}
}

interface IReferralFormV2Request {
  id: FormControl<number | null> | number | null;
  referNo: FormControl<string | null> | string | null;
  referNoLocal: FormControl<string | null> | string | null;
  referralPoint: FormControl<number | null> | number | null;
  referralOptionsId: FormControl<number | null> | number | null;
  referralOptionsValue: FormControl<string | null> | string | null;
  treatmentProvided: FormControl<string | null> | string | null;
  treatmentProvidedLocal: FormControl<string | null> | string | null;
  referralEndDate: FormControl<string | null> | string | null;
  referralType: FormControl<number | null> | number | null;
  toHospital: FormControl<string | null> | string | null;
  toHospitalLocal: FormControl<string | null> | string | null;
  chiefComplaint: FormControl<string | null> | string | null;
  chiefComplaintLocal: FormControl<string | null> | string | null;
  pastHistory: FormControl<string | null> | string | null;
  pastHistoryLocal: FormControl<string | null> | string | null;
  presentHistory: FormControl<string | null> | string | null;
  presentHistoryLocal: FormControl<string | null> | string | null;
  physicalExamination: FormControl<string | null> | string | null;
  physicalExaminationLocal: FormControl<string | null> | string | null;
  resultLabAndXRay: FormControl<string | null> | string | null;
  resultLabAndXRayLocal: FormControl<string | null> | string | null;
  initialDiagnosis: FormControl<string | null> | string | null;
  initialDiagnosisLocal: FormControl<string | null> | string | null;
  principleDiagnosis: FormControl<string | null> | string | null;
  principleDiagnosisLocal: FormControl<string | null> | string | null;
  resultOfTreatment: FormControl<string | null> | string | null;
  resultOfTreatmentLocal: FormControl<string | null> | string | null;
  reason: FormControl<number | null> | number | null;
  reasonForSent: FormControl <number | null> | number | null;
  otherNote: FormControl<string | null> | string | null;
  otherNoteLocal: FormControl<string | null> | string | null;
  signedDate: FormControl<string | null> | string | null;
  createdDate: FormControl<string | null> | string | null;
  patientUuid: FormControl<string | null> | string | null;
  admissionNumber: FormControl<string | null> | string | null;

  certificate_name: FormControl<number | null> | number | null;
  visit_uuid: FormControl<string | null> | string | null;
  doctorSign: FormGroup<SignatureGroupForm> | SignatureGroupFormModel | null;
}

export class ReferralFormV2CertificatesRequestForm implements IReferralFormV2Request {
	id = new FormControl<number | null>(null);
  referNo = new FormControl<string | null>(null);
  referNoLocal = new FormControl<string | null>(null);
  referralPoint = new FormControl<number | null>(null);
  referralOptionsId = new FormControl<number | null>(null);
  referralOptionsValue = new FormControl<string | null>(null);
  treatmentProvided = new FormControl<string | null>(null);
  treatmentProvidedLocal = new FormControl<string | null>(null);
  referralEndDate = new FormControl<string | null>(null);
  referralType = new FormControl<number | null>(null);
  toHospital = new FormControl<string | null>(null);
  toHospitalLocal = new FormControl<string | null>(null);
  chiefComplaint = new FormControl<string | null>(null);
  chiefComplaintLocal = new FormControl<string | null>(null);
  pastHistory = new FormControl<string | null>(null);
  pastHistoryLocal = new FormControl<string | null>(null);
  presentHistory = new FormControl<string | null>(null);
  presentHistoryLocal = new FormControl<string | null>(null);
  physicalExamination = new FormControl<string | null>(null);
  physicalExaminationLocal = new FormControl<string | null>(null);
  resultLabAndXRay = new FormControl<string | null>(null);
  resultLabAndXRayLocal = new FormControl<string | null>(null);
  initialDiagnosis = new FormControl<string | null>(null);
  initialDiagnosisLocal = new FormControl<string | null>(null);
  principleDiagnosis = new FormControl<string | null>(null);
  principleDiagnosisLocal = new FormControl<string | null>(null);
  resultOfTreatment = new FormControl<string | null>(null);
  resultOfTreatmentLocal = new FormControl<string | null>(null);
  reason = new FormControl<number | null>(null);
  reasonForSent = new FormControl<number | null>(null);
  otherNote = new FormControl<string | null>(null);
  otherNoteLocal = new FormControl<string | null>(null);
  signature = new FormControl<string | null>(null);
  signedDate = new FormControl<string | null>(null);
  createdDate = new FormControl<string | null>(null);
  patientUuid = new FormControl<string | null>(null);
  admissionNumber = new FormControl<string | null>(null);

  certificate_name = new FormControl<number | null>(null);
  visit_uuid = new FormControl<string | null>(null);
  doctorSign = new FormGroup<SignatureGroupForm>(new SignatureGroupForm());
}

export class ReferralFormV2RequestFormModel implements IReferralFormV2Request {
  id: number | null;
  referNo: string | null;
  referNoLocal: string | null;
  referralPoint: number | null;
  referralOptionsId: number | null;
  referralOptionsValue: string | null;
  treatmentProvided: string | null;
  treatmentProvidedLocal: string | null;
  referralEndDate: string | null;
  referralType: number | null;
  toHospital: string | null;
  toHospitalLocal: string | null;
  chiefComplaint: string | null;
  chiefComplaintLocal: string | null;
  pastHistory: string | null;
  pastHistoryLocal: string | null;
  presentHistory: string | null;
  presentHistoryLocal: string | null;
  physicalExamination: string | null;
  physicalExaminationLocal: string | null;
  resultLabAndXRay: string | null;
  resultLabAndXRayLocal: string | null;
  initialDiagnosis: string | null;
  initialDiagnosisLocal: string | null;
  principleDiagnosis: string | null;
  principleDiagnosisLocal: string | null;
  resultOfTreatment: string | null;
  resultOfTreatmentLocal: string | null;
  reason: number | null;
  reasonForSent: number | null;
  otherNote: string | null;
  otherNoteLocal: string | null;
  signature: string | null;
  signedDate: string | null;
  createdDate: string | null;
  patientUuid: string | null;
  admissionNumber: string | null;
  certificate_name: number | null;
  visit_uuid: string | null;
  doctorSign: SignatureGroupFormModel;

	static mapFromViewModel(viewData: ReferralFormV2ViewModel): any {
		const formData = new ReferralFormV2RequestFormModel();

    formData.id = viewData.id;
		formData.referNo = viewData.refer_no;
		formData.referNoLocal = viewData.refer_no_local;
		formData.referralPoint = viewData.referral_point;
		formData.referralOptionsId = viewData.referral_options;
		formData.treatmentProvided = viewData.treatment_provided;
		formData.treatmentProvidedLocal = viewData.treatment_provided_local;
		formData.referralEndDate = viewData.referral_end_date;
		formData.referralType = viewData.referral_type;
		formData.toHospital = viewData.to_hospital;
		formData.toHospitalLocal = viewData.to_hospital_local;
		formData.chiefComplaint = viewData.chief_complaint;
		formData.chiefComplaintLocal = viewData.chief_complaint_local;
		formData.pastHistory = viewData.past_history;
		formData.pastHistoryLocal = viewData.past_history_local;
		formData.presentHistory = viewData.present_history;
		formData.presentHistoryLocal = viewData.present_history_local;
		formData.physicalExamination = viewData.physical_examination;
		formData.physicalExaminationLocal = viewData.physical_examination_local;
		formData.resultLabAndXRay = viewData.result_lab_and_xray;
		formData.resultLabAndXRayLocal = viewData.result_lab_and_xray_local;
		formData.initialDiagnosis = viewData.diagnosis;
		formData.initialDiagnosisLocal = viewData.diagnosis_local;
		formData.principleDiagnosis = viewData.main_diagnosis;
		formData.principleDiagnosisLocal = viewData.main_diagnosis_local;
		formData.resultOfTreatment = viewData.result_of_treatment;
		formData.resultOfTreatmentLocal = viewData.result_of_treatment_local;
		formData.reason = viewData.reason;
		formData.reasonForSent = viewData.reason_for_sent;
		formData.otherNote = viewData.other_note;
		formData.otherNoteLocal = viewData.other_note_local;
    formData.signature = viewData.signature;
		formData.signedDate = viewData.signed_date;
		formData.createdDate = viewData.created_date;
    formData.patientUuid = viewData.patient_uuid;
    formData.admissionNumber = viewData.admission_number;
    formData.certificate_name = viewData.certificate_name;
    formData.visit_uuid = viewData.visit_uuid;
    if (viewData.doctorSign) {
			formData.doctorSign.sign = viewData.doctorSign as any as IAttachment;
		}

		return formData;
	}
}
