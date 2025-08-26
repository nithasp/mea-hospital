import { formatLocalDate } from "@shared/functions/date.functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { ReferralFormModel } from "../forms/referral.form";
import { EmployeeViewModel } from "../views/employee.view";
import { PatientViewModel } from "../views/patient.view";

export class ReferralPayload {
	referral_type: number;
	forwarding_person: number;
	relationships: number;
	actual_paid: number;
	issue_date: string;
	admitted_date: string;
	discharged_date: string;
	patient_type: number;
	hospital_id: number;
	reason: string;
	status_referral: number;
	employee: EmployeeViewModel;
	patient: PatientViewModel;

	installments: number;
	reason_installment: string;

	amount: number;

	static mapFromFormModel(formData: ReferralFormModel): ReferralPayload {
		const payload = new ReferralPayload();
		payload.referral_type = formData.referral_type;
		payload.forwarding_person = formData.forwarding_person;
		payload.relationships = formData.relationships;
		payload.actual_paid = formData.actual_paid ? 1 : 0;
		payload.issue_date = formData.issue_date ? formatLocalDate(formData.issue_date as string) : "";
		payload.patient_type = formData.patient_type;
		payload.hospital_id = formData.hospital_id;
		payload.reason = formData.reason;

		payload.installments = formData.installments ? 1 : 0;
		payload.reason_installment = formData.reason_installment;

		payload.admitted_date = formData.admitted_date ? formatLocalDate(formData.admitted_date) : "";
		payload.discharged_date = formData.discharged_date ? formatLocalDate(formData.discharged_date) : "";

		payload.amount = formData.amount;
		return payload;
	}

	static mapUpdatedFromFormModel(formData: ReferralFormModel): ReferralPayload {
		const payload = new ReferralPayload();
		payload.issue_date = formData.issue_date ? formatLocalDate(formData.issue_date as string) : "";
		payload.patient_type = formData.patient_type;
		payload.hospital_id = formData.hospital_id;
		payload.reason = formData.reason;
		payload.status_referral = 1;

		payload.installments = formData.installments ? 1 : 0;
		payload.reason_installment = formData.reason_installment;

		payload.admitted_date = formData.admitted_date ? formatLocalDate(formData.admitted_date) : "";
		payload.discharged_date = formData.discharged_date ? formatLocalDate(formData.discharged_date) : "";

		payload.forwarding_person = formData.forwarding_person;
		payload.relationships = formData.relationships;
		payload.actual_paid = formData.actual_paid ? 1 : 0;
		payload.amount = formData.amount;

		return payload;
	}

	static mapFromFormEditModel(formData: ReferralFormModel): ReferralPayload {
		const payload = new ReferralPayload();
		payload.issue_date = formData.issue_date ? formatLocalDate(formData.issue_date as string) : "";
		payload.patient_type = formData.patient_type;
		payload.hospital_id = formData.hospital_id;
		payload.reason = formData.reason;

		payload.installments = formData.installments ? 1 : 0;
		payload.reason_installment = formData.reason_installment;

		payload.admitted_date = formData.admitted_date ? formatLocalDate(formData.admitted_date) : "";
		payload.discharged_date = formData.discharged_date ? formatLocalDate(formData.discharged_date) : "";
		return payload;
	}

	mapEmployeeForReferral(dataEmployee: EmployeeViewModel) {
		this.employee = dataEmployee;
		if (dataEmployee.citizen_id) this.employee.citizen_id = dataEmployee.citizen_id.replaceAll("-", "");
		if (dataEmployee.mobile) this.employee.mobile = dataEmployee.mobile.replaceAll("-", "");
	}

	mapPatientForReferral(dataPatient: PatientViewModel) {
		this.patient = dataPatient;
		if (dataPatient.citizen_id) this.patient.citizen_id = dataPatient.citizen_id.replaceAll("-", "");
		if (dataPatient.mobile) this.patient.mobile = dataPatient.mobile.replaceAll("-", "");
	}

	mapDateRange(dataRange: IDateRange) {
		this.admitted_date = dataRange.begin;
		this.discharged_date = dataRange.end;
	}
}
