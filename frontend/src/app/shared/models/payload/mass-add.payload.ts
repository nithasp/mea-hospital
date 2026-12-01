import { MassAddListForm, PatientMedBenefitFormModel } from "@shared/models/forms/patient.form";
import { IDeletableEntity } from "../interfaces/base/IBase";
import { PaymentTypePayload } from "./payment-type.payload";

export class PatientBatchPayload {
	patientIdUlid: string;
	title: number;
	firstName: string;
	lastName: string;
	severity: number;
	paymentData?: IDeletableEntity<PaymentTypePayload, string>;

	static mapForPayload(formData: MassAddListForm) {
		const payload = new PatientBatchPayload();
		payload.patientIdUlid = formData.patientIdUlid.value as string;
		payload.title = formData.initial.value as number;
		payload.firstName = formData.firstName.value as string;
		payload.lastName = formData.lastName.value as string;
		payload.severity = formData.severity.value as number;

		return payload;
	}
}

export class MassAddPayload {
	batchSize: number;
	items: PatientBatchPayload[];

	static mapForPayload(formData: MassAddListForm[]) {
		const payload = new MassAddPayload();
		payload.batchSize = formData.length || 0;
		payload.items = formData.map(item => PatientBatchPayload.mapForPayload(item));
		return payload;
	}
}


export class PatientBatchPaymentDataPayload {
	patientIdUlid: string;
	paymentData: IDeletableEntity<PaymentTypePayload, string>;

	static mapForPayload(patientId: string, paymentData: PatientMedBenefitFormModel[] = []) {
		const payload = new PatientBatchPayload();
		payload.patientIdUlid = patientId;
		payload.paymentData = {
			items: paymentData.map((item, index) => PaymentTypePayload.mapForPayload(item, index, true, false)),
			deletedItems: []
		}

		return payload;
	}
}

export class MassAddPaymentDataPayload {
	batchSize: number;
	items: PatientBatchPayload[];

	static mapForPayload(patientIds: string[], paymentData: PatientMedBenefitFormModel[] = []) {
		const payload = new MassAddPayload();
		payload.batchSize = patientIds.length || 0;
		payload.items = patientIds.map(patientId => PatientBatchPaymentDataPayload.mapForPayload(patientId, paymentData));
		return payload;
	}
}
