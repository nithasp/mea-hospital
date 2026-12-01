import { IEmployee } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IEmployee";
import { IPatient } from "src/app/features/restricted-features/patient-referral/core/interfaces/http/IPatient";
import { EmployeeViewModel } from "src/app/features/restricted-features/patient-referral/core/models/views/employee.view";
import { PatientViewModel } from "src/app/features/restricted-features/patient-referral/core/models/views/patient.view";
import { PatientSearchViewModel } from "src/app/features/restricted-features/patient-referral/core/models/views/patient-search.view";

import { formatLocalDate } from "@shared/functions/date.functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

import { ICapabilityRegister } from "../../interfaces/http/ICapabilityRegister";
import { IExpense } from "../../interfaces/http/IExpense";
import { ISuggestionRegister } from "../../interfaces/http/ISuggestionRegister";
import { SocialWorkRegisterFormModel } from "../forms/social-work-register.form";
import { ExpenseViewModel } from "../views/expense.view";

export class SocialWorkRegisterPayload {
	social_number: string;
	social_infringe_number: string;
	accident_date: string;
	accident_time: string;
	location: string;
	station: string;
	accident_type: number;
	infringe: boolean;
	admitted_date: string;
	discharged_date: string;
	amount_date: string;
	hospital_id: number;
	hospital_name: string;
	detail: string;
	reason: string;
	dateRange: IDateRange;
	employee: IEmployee;
	patient: IPatient;
	medical_service: IExpense[];
	suggestion: ISuggestionRegister[];
	capability: ICapabilityRegister[];
	assessment_number: string;

	static mapFromFormModel(formData: SocialWorkRegisterFormModel): SocialWorkRegisterPayload {
		const payload = new SocialWorkRegisterPayload();
		payload.social_number = formData.social_number;
		payload.social_infringe_number = formData.social_infringe_number;

		payload.accident_date = formData.accident_date ? formatLocalDate(formData.accident_date as string) : "";
		payload.accident_time = formData.accident_time;
		payload.location = formData.location;
		payload.station = formData.station;
		payload.accident_type = formData.accident_type;
		payload.infringe = formData.infringe;
		payload.amount_date = formData.amount_date ? formData.amount_date.toString() : formData.amount_date;
		payload.hospital_id = formData.hospital_id;
		payload.detail = formData.detail;
		payload.reason = formData.reason;

		payload.admitted_date = formData.admitted_date ? formatLocalDate(formData.admitted_date) : "";
		payload.discharged_date = formData.discharged_date ? formatLocalDate(formData.discharged_date) : "";

		payload.assessment_number = formData.assessment_number;

		return payload;
	}

	mapDateRange(dataRange: IDateRange) {
		this.admitted_date = dataRange ? formatLocalDate(dataRange.begin) : "";
		this.discharged_date = dataRange ? formatLocalDate(dataRange.end) : "";
	}

	mapEmployeeAndPatient(dataPatientAndEmployee: PatientSearchViewModel) {
		this.employee = EmployeeViewModel.mapFromHttpModel(dataPatientAndEmployee.employee);
		if (dataPatientAndEmployee.employee.citizen_id)
			this.employee.citizen_id = dataPatientAndEmployee.employee.citizen_id.replaceAll("-", "");
		if (dataPatientAndEmployee.employee.mobile)
			this.employee.mobile = dataPatientAndEmployee.employee.mobile.replaceAll("-", "");

		this.patient = PatientViewModel.mapFromHttpModel(dataPatientAndEmployee.patient);
		if (dataPatientAndEmployee.patient.citizen_id)
			this.patient.citizen_id = dataPatientAndEmployee.patient.citizen_id.replaceAll("-", "");
		if (dataPatientAndEmployee.patient.mobile)
			this.patient.mobile = dataPatientAndEmployee.patient.mobile.replaceAll("-", "");
	}

	mapPatient(dataPatient: PatientViewModel) {
		this.patient = PatientViewModel.mapFromHttpModel(dataPatient);
		if (dataPatient.citizen_id) this.patient.citizen_id = dataPatient.citizen_id.replaceAll("-", "");
		if (dataPatient.mobile) this.patient.mobile = dataPatient.mobile.replaceAll("-", "");
	}

	mapMedicalService(data: ExpenseViewModel[]) {
		this.medical_service = data.map(e => ({ ...e }));
	}

	mapCapability(data: any[]) {
		this.capability = data.map(e => ({
			id: e.number,
			assessment_number: e.assessment_number,
			user_created_date: e.user_created_date,
			evaluation_date: e.evaluation_date,
			begin_date_treatment: e.begin_date_treatment,
			end_date_treatment: e.end_date_treatment,
			symptom: e.symptom,
			organs: e.organs,
			rehabilitation: e.rehabilitation, // true = เลือกส่งฟื้นฟู, false = ไม่เลือกส่งฟื้นฟู
			died: e.died, // true = เลือกเสียชีวิต, false = ไม่เลือกเสียชีวิต
			cause_death: e.cause_death,
			impairment: e.impairment, // true = เลือกมีการสูญเสียสมรรถภาพ, false = เลือกไม่มีการสูญเสียสมรรถภาพ
			impairment_text: e.impairment_text,
			loss_limbs: e.loss_limbs
		}));
	}

	mapSuggestion(data: any[]) {
		this.suggestion = data.map(e => ({
			suggestion_date: e.suggestion_date,
			suggestion_type: e.suggestion_type,
			amount: e.amount,
			detail: e.detail
		}));
	}
}
