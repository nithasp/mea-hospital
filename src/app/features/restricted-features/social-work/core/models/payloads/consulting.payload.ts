import { formatLocalDate } from "@shared/functions/date.functions";

import { ConsultingFormModel } from "../forms/consulting.form";
import { EmployeeViewModel } from "../views/employee.view";
import { PatientViewModel } from "../views/patient.view";

export class ConsultingPayload {
	social_id: number;
	id: number | null; // suggestion_id
	patient_id: number; // hidden key เลขไอดีผู้ป่วย
	suggestion_date: string;
	suggestion_type: number; // 1 = ให้คำปรึกษาภายใน , 2 = ให้คำปรึกษาภายนอก
  suggestion_type_name: string;
	amount: number;
	detail: string;

	employee?: EmployeeViewModel;
	patient?: PatientViewModel;

	static mapFromFormModel(formData: ConsultingFormModel): ConsultingPayload {
		const payload = new ConsultingPayload();
		payload.id = formData.id;
		payload.patient_id = formData.patient_id;
		payload.suggestion_date = formData.suggestion_date ? formatLocalDate(formData.suggestion_date as string) : "";
		payload.suggestion_type = formData.suggestion_type;
    payload.suggestion_type_name = formData.suggestion_type_name;
		payload.amount = formData.amount;
		payload.detail = formData.detail;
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

	mapSocialId(socialId: number) {
		this.social_id = socialId;
	}
}
