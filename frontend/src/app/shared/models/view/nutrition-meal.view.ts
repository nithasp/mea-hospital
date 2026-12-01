import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { INutritionMealPrepare } from "../interfaces/http/INutritionMealPrepare";
import { DiagnosisViewModel } from "./examination-note.view";

export class NutritionMealPrepareViewModel extends ConcurrencyRequestV2 {
	integration_id: number;
	department_name: string;
	religion?: string | null;
	patient_name?: string;
	food_allergy: string[];
	past_history: string[];
	npo?: string | null;
	station_uuid?: string | null;
	station_name?: string | null;
	room_no?: number | null;
	bed_no?: string | null;
	meal_preparation_status: string;
	note?: string | null;
	visit_status?: string | null;
	order_no: number | null;
	patient_id: number | null;
	patient_uuid: string;
	doctor_id?: number | null;
	doctor_uuid?: string | null;
	visit_id: number;
	visit_uuid: string;
	department_id?: number | null;
	department_uuid: string;
	patient_type: string;
	order_date: string;
	hospital_uuid: string;
	order_status?: string | null;
	item_name_english?: string;
	item_name_local?: string | null;
	unit_english?: string;
	unit_local?: string | null;
	category_name?: string | null;
	sub_category_name?: string | null;
	total_calorie?: number | null;
	halal_status?: number;
	meal_group?: string;
	meal_sub_group?: string;
	quantity?: number | null;
	order_item_id: number;
	order_item_status?: string;
	start_date?: string;
  instruction: string;
  admission_no: string;
  diagnosis_list?: DiagnosisViewModel[];

	static mapFromHttpModel(httpData: INutritionMealPrepare): NutritionMealPrepareViewModel {
		const viewData = new NutritionMealPrepareViewModel();
		viewData.integration_id = httpData.integration_id;
		viewData.department_name = httpData.department_name;
		viewData.religion = httpData.religion; // Keeping null values as is
		viewData.patient_name = httpData.patient_name;
		viewData.food_allergy = httpData.food_allergy?.split(",") || [];
		viewData.past_history = httpData.past_history?.split(",") || [];
		viewData.npo = httpData.npo;
		viewData.station_uuid = httpData.station_uuid;
		viewData.station_name = httpData.station_name;
		viewData.room_no = httpData.room_no;
		viewData.bed_no = httpData.bed_no;
		viewData.meal_preparation_status = httpData.meal_preparation_status;
		viewData.note = httpData.note;
		viewData.visit_status = httpData.visit_status;
		viewData.order_no = httpData.order_no;
		viewData.patient_id = httpData.patient_id;
		viewData.patient_uuid = httpData.patient_uuid;
		viewData.doctor_id = httpData.doctor_id;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.visit_id = httpData.visit_id;
		viewData.visit_uuid = httpData.visit_uuid;
		viewData.department_id = httpData.department_id;
		viewData.department_uuid = httpData.department_uuid;
		viewData.patient_type = httpData.patient_type;
		viewData.order_date = httpData.order_date;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.order_status = httpData.order_status;
		viewData.item_name_english = httpData.item_name_english;
		viewData.item_name_local = httpData.item_name_local;
		viewData.unit_english = httpData.unit_english;
		viewData.unit_local = httpData.unit_local;
		viewData.category_name = httpData.category_name;
		viewData.sub_category_name = httpData.sub_category_name;
		viewData.total_calorie = httpData.total_calorie;
		viewData.halal_status = httpData.halal_status;
		viewData.meal_group = httpData.meal_group;
		viewData.meal_sub_group = httpData.meal_sub_group;
		viewData.quantity = httpData.quantity;
		viewData.order_item_id = httpData.order_item_id;
		viewData.order_item_status = httpData.order_item_status;
		viewData.is_active = httpData.is_active;
		viewData.created_at = formatLocalDateTime(httpData.created_at, "DD-MM-YYYY hh:mm");
		viewData.updated_at = formatLocalDateTime(httpData.updated_at, "DD-MM-YYYY hh:mm");
		viewData.created_by = httpData.created_by;
		viewData.updated_by = httpData.updated_by;
    viewData.instruction = httpData.instruction;
    viewData.admission_no = httpData.admission_no;
    viewData.diagnosis_list = httpData?.diagnosis_obj ?? []; 


		return viewData;
	}
}
