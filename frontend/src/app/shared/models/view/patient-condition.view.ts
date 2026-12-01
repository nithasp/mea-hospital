import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IPatientCondition } from "../interfaces/http/IPatientCondition";

export class PatientConditionViewModel extends ConcurrencyRequest {
	id: number;
	value?: string;
	type?: string;
	patient_condition_id: string;
	patient_condition_detail: string;
	sex: string;
	age_range_start: number;
	age_unit_start: string;
	age_range_end: number;
	age_unit_end: string;
	other: string;
	is_active: number;
	created_at: string;
	updated_at: string;
	delete_at: string;
	created_by: number;
	updated_by: number;
	deleted_by: number;

	static mapFromHttpModel(httpData: IPatientCondition): PatientConditionViewModel {
		let viewData = new PatientConditionViewModel();
		viewData.id = httpData.id;
		viewData.type = httpData.id == 0 ? undefined : "Other Conditions";
		viewData.value = `${httpData.patient_condition_id}: ${httpData.patient_condition_detail}`;
		viewData.patient_condition_detail = httpData.patient_condition_detail;
		viewData.sex = httpData.sex;
		viewData.age_range_start = httpData.age_range_start;
		viewData.age_unit_start = httpData.age_unit_start;
		viewData.age_range_end = httpData.age_range_end;
		viewData.age_unit_end = httpData.age_unit_end;
		viewData.other = httpData.other;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at;
		viewData.updated_at = httpData.updated_at;
		viewData.delete_at = httpData.delete_at;
		viewData.created_by = httpData.created_by;
		viewData.updated_by = httpData.updated_by;
		viewData.deleted_by = httpData.deleted_by;
		return viewData;
	}
}
