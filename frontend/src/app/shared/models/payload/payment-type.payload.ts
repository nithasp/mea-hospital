import { PaymentModeEnum, PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { getLocalEndOfMonthByFormat, getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import {
	CardDetailFormModel,
	PatientMedBenefitCompanyContractFormModel,
	PatientMedBenefitFormModel,
	PatientMedBenefitGovermentFormModel,
	PatientMedBenefitInsuranceFormModel,
	SelfPayPaymentModeFormModel
} from "@shared/models/forms/patient.form";

import { IDeletableEntity } from "../interfaces/base/IBase";

export class PaymentTypePayload {
	idUlid: string | null;
	note: string;
	paymentPriority: number;
	coverageAmount: number;
	insurance: InsurancePaymentTypePayload | null;
	companyContract: CompanyContractPaymentTypePayload | null;
	government: GovermentPaymentTypePayload | null;
	employerPays: string | null;
	paymentMethod: number;
	orgPaymentMethodIdUlid: string;
	documents: Array<string>;
	isSelectedForVisit?: boolean;
	isActive?: boolean;
	parentPpmIdUlid: string | null;
	selfPayModes: SelfPayModesPayload[];

	static mapForPayload(
		data: PatientMedBenefitFormModel,
		priority: number,
		isCreateVisitPayload = false,
		isUpdate = false,
    isEditPlan?: boolean
	) {
		const payload = new PaymentTypePayload();
		if (isCreateVisitPayload) {
			if (isUpdate) {
				payload.parentPpmIdUlid = data.parentPpmIdUlid as string ?? null;
				payload.idUlid = data.idUlid;
			} else {
				payload.parentPpmIdUlid = data.idUlid;
				payload.idUlid = null;
			}
		} else {
			payload.idUlid = data.idUlid;
			payload.parentPpmIdUlid = null;
		}
		payload.note = data.note as string;
		payload.paymentPriority = priority;
		payload.paymentMethod = data.paymentTypeId as number;
		payload.orgPaymentMethodIdUlid = data.orgPaymentMethodIdUlid as string;
		payload.isSelectedForVisit = isEditPlan ? true : (data.isSelectedForVisit as boolean) || false;
		payload.isActive = data.isActive as boolean;
		payload.documents = data.document?.map(ids => ids.idUlid) as string[];
		if (data.paymentTypeValue === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT) {
			payload.coverageAmount = data.paymentTypeFormGroup.coverageAmount as number;
			payload.companyContract = CompanyContractPaymentTypePayload.mapForPayload(
				data.paymentTypeFormGroup as PatientMedBenefitCompanyContractFormModel
			);
		}
		if (data.paymentTypeValue === PaymentTypeEnum.SELF_PAY && data?.selfPaymentModes?.length) {
			payload.selfPayModes = data.selfPaymentModes.map(item => SelfPayModesPayload.mapForPayload(item));
		}
		if (data.paymentTypeValue === PaymentTypeEnum.INSURANCE) {
			payload.coverageAmount = data.paymentTypeFormGroup.coverageAmount as number;
			payload.insurance = InsurancePaymentTypePayload.mapForPayload(
				data.paymentTypeFormGroup as PatientMedBenefitInsuranceFormModel
			);
		}
		if (data.paymentTypeValue === PaymentTypeEnum.GOVERNMENT_MANAGEMENT) {
			payload.government = GovermentPaymentTypePayload.mapForPayload(data.paymentTypeFormGroup as any);
		}
		return payload;
	}
}

export class SelfPayModesPayload {
	id: any;
	isDefault: boolean;
	paymentMode: number;
	cards: IDeletableEntity<CardDetailPayload, string> | null;

	static mapForPayload(formData: SelfPayPaymentModeFormModel): SelfPayModesPayload {
		const payload = new SelfPayModesPayload();
		payload.id = formData.id;
		payload.isDefault = formData.isDefault as boolean;
		payload.paymentMode = formData.paymentModeId as number;
		if (formData?.cardDetail && formData.paymentModeValue === PaymentModeEnum.CREDIT_CARD) {
			payload.cards = { items: [CardDetailPayload.mapForPayload(formData.cardDetail)], deletedItems: [] };
		}
		return payload;
	}
}

export class CardDetailPayload {
	id: number | null;
	cardNumber: string;
	cvv: string;
	cardValidFrom: string;
	cardValidTo: string | null;

	static mapForPayload(cardDetail: CardDetailFormModel): CardDetailPayload {
		const payload = new CardDetailPayload();
		payload.id = (cardDetail.id as number) || null;
		payload.cardNumber = cardDetail.cardNumber?.replace(/ /g, "") as string;
		payload.cvv = cardDetail.cvv as string;
		// payload.cardValidFrom = cardDetail.cardValidFrom;
		payload.cardValidTo = cardDetail?.expiry ? getLocalEndOfMonthByFormat(cardDetail.expiry as string, "MM/YY") : null;
		return payload;
	}
}

export class InsurancePaymentTypePayload {
	orgPlanIdUlid: string |null;
	masPlanId : string;
	coverageAmount: number;
	validFrom: string;
	validTo: string;
	patientPaymentMethodIdUlid: string;

	static mapForPayload(insuranceFormData: PatientMedBenefitInsuranceFormModel) {
		const payload = new InsurancePaymentTypePayload();
		payload.patientPaymentMethodIdUlid = insuranceFormData.patientPaymentMethodIdUlid as string;
		payload.orgPlanIdUlid = null;
		payload.masPlanId = insuranceFormData.planId as string;
		payload.validFrom = getUTCStartOfDay(insuranceFormData.validityStartDate as string);
		payload.validTo = getUTCEndOfDay(insuranceFormData.validityEndDate as string);
		payload.coverageAmount = insuranceFormData.coverageAmount as number;
		return payload;
	}
}

export class CompanyContractPaymentTypePayload {
	orgPlanIdUlid: string |null;
	masPlanId : string;
	coverageAmount: number;
	employeeId: string;
	validFrom: string;
	validTo: string;
	idUlid: string;

	static mapForPayload(companyContractFormData: PatientMedBenefitCompanyContractFormModel) {
		const payload = new CompanyContractPaymentTypePayload();
		payload.idUlid = companyContractFormData.patientPaymentMethodIdUlid as string;
		payload.orgPlanIdUlid = null;
		payload.masPlanId = companyContractFormData.companyPlanId as string;
		payload.employeeId = companyContractFormData.employeeId as string;
		payload.validFrom = getUTCStartOfDay(companyContractFormData.validityStartDate as string);
		payload.validTo = getUTCEndOfDay(companyContractFormData.validityEndDate as string);
		return payload;
	}
}


export class GovermentPaymentTypePayload {
	orgPlanIdUlid: string |null;
	masPlanId : string;
	idUlid: string;

	static mapForPayload(govtContractFormData: PatientMedBenefitGovermentFormModel) {
		const payload = new GovermentPaymentTypePayload();
		payload.idUlid = govtContractFormData.patientPaymentMethodIdUlid as string;
		payload.orgPlanIdUlid = null;
		payload.masPlanId = govtContractFormData.planId as string;
		return payload;
	}
}