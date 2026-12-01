import { sumBy } from "lodash";

import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { getCurrentLocalDateTime, getCurrentLocalTime } from "@shared/functions";

import { IPatientOrderNutrition } from "../interfaces/http/IPatientOrderNutrition";
import { PatientOrderNutritionViewModel } from "../view/patient-order-nutrition.view";

interface IPatientOrderNutritionFormGroup {
	order_item_id: FormControl<number | null> | number | null;
	order_id: FormControl<number | null> | number | null;
	nutrition_item: FormControl<number | null> | number | null;
	nutrition_item_id: FormControl<string | null> | string | null;
	nutrition_item_name: FormControl<string | null> | string | null;
  nutrition_item_price: FormControl<number | null> | number | null;
	nutrition_unit_name: FormControl<string | null> | string | null;
	halal_status: FormControl<number | null> | number | null;
	total_calorie: FormControl<number | null> | number | null;
	ingridient_list: FormControl<string[] | null> | string[] | null;
	meal_group: FormControl<number | null> | number | null;
	meal_group_name: FormControl<string | null> | string | null;
	meal_sub_group: FormControl<number | null> | number | null;
	meal_sub_group_name: FormControl<string | null> | string | null;
	instruction: FormControl<string | null> | string | null;
	order_item_status: FormControl<string | null> | string | null;
	quantity: FormControl<number | null> | number | null;
	price: FormControl<number | null> | number | null;
	station_uuid: FormControl<string | null> | string | null;
	station_name: FormControl<string | null> | string | null;
	department_name: FormControl<string | null> | string | null;
	created_by: FormControl<string | null> | string | null;
	ipd_order_type: FormControl<any | null> | string | null;
	ipd_start_date: FormControl<string | null> | string | null;
	ipd_start_time: FormControl<string | null> | string | null;
	ipd_end_date: FormControl<string | null> | string | null;
	ipd_note: FormControl<string | null> | string | null;
	ipd_doctor_uuid: FormControl<string | null> | string | null;
	ipd_is_on_behalf: FormControl<boolean | null> | boolean | null;
	on_behalf_data?: FormControl<any | null> | string | null;
  is_reload?: FormControl<boolean | null> | boolean | null;
  item_opd_price?: FormControl<number | null> | number | null;
  item_ipd_price?: FormControl<number | null> | number | null;
  opd_reimbursement_price?: FormControl<number | null> | number | null;
  ipd_reimbursement_price?: FormControl<number | null> | number | null;
  self_pay?: FormControl<boolean | null> | boolean | null;
  billing_status?: FormControl<string | null> | string | null;
  cancel_reason?: FormControl<string | null> | string | null;
  self_pay_price?: FormControl<number | null> | number | null;
  nutrition_unit_price?: FormControl<number | null> | number | null;	
	meta_data: FormControl<PatientOrderNutritionViewModel | null> | PatientOrderNutritionViewModel | null;
}

export class PatientOrderNutritionFormGroup implements IPatientOrderNutritionFormGroup {
	order_item_id = new FormControl<number | null>(null);
	order_id = new FormControl<number | null>(null);
	nutrition_item = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	nutrition_item_id = new FormControl<string | null>(null);
	nutrition_item_name = new FormControl<string | null>(null);
	nutrition_unit_name = new FormControl<string | null>(null);
  nutrition_item_price = new FormControl<number | null>(null);
	halal_status = new FormControl<number | null>(null);
	total_calorie = new FormControl<number | null>(0);
	ingridient_list = new FormControl<string[] | null>([]);
	meal_group = new FormControl<number | null>(null);
	meal_group_name = new FormControl<string | null>(null);
	meal_sub_group = new FormControl<number | null>(null);
	instruction = new FormControl<string | null>(null);
	meal_sub_group_name = new FormControl<string | null>(null);
	order_item_status = new FormControl<string | null>(null);
	quantity = new FormControl<number | null>(null);
	price = new FormControl<number | null>(0.0);
	station_uuid = new FormControl<string | null>(null);
	station_name = new FormControl<string | null>(null);
	department_name = new FormControl<string | null>(null);
	created_by = new FormControl<string | null>(null);
	ipd_order_type = new FormControl<any | null>(null);
	ipd_start_date = new FormControl<string | null>(getCurrentLocalDateTime(), {
		validators: [Validators.required],
		nonNullable: true
	});
	ipd_start_time = new FormControl<string | null>(getCurrentLocalTime("HH:mm"), {
		validators: [Validators.required],
		nonNullable: true
	});
	ipd_end_date = new FormControl<string | null>(null);
	ipd_note = new FormControl<string | null>(null);
	ipd_doctor_uuid = new FormControl<string | null>(null);
	ipd_is_on_behalf = new FormControl<boolean | null>(false);
	on_behalf_data = new FormControl<any | null>(null);
  is_reload = new FormControl<boolean | null>(false);
  item_opd_price = new FormControl<number | null>(null);
  item_ipd_price = new FormControl<number | null>(null);
  opd_reimbursement_price = new FormControl<number | null>(null);
  ipd_reimbursement_price = new FormControl<number | null>(null);
  self_pay = new FormControl<boolean | null>(null);
  billing_status = new FormControl<string | null>(null);
  cancel_reason? =new FormControl<string | null>(null);
  self_pay_price = new FormControl<number | null>(null);
  nutrition_unit_price = new FormControl<number | null>(null);	
	meta_data = new FormControl<PatientOrderNutritionViewModel | null>(null);
}

export class PatientOrderNutritionFormGroupModel {
	order_item_id: number;
	order_id: number;
	nutrition_item: number;
	nutrition_item_id: string;
	nutrition_item_name: string;
  nutrition_item_price: number;
	nutrition_unit_name: string;
	halal_status: number;
	total_calorie: number;
	ingridient_list: string[];
	meal_group: number;
	meal_group_name: string;
	meal_sub_group: number;
	meal_sub_group_name: string;
	instruction: string;
	order_item_status: string;
	quantity: number;
	price: number;
	station_uuid?: string;
	station_name?: string;
	department_name?: string;
	created_by: string;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	on_behalf_data?:any;
  item_opd_price?: number;
  item_ipd_price?: number;
  opd_reimbursement_price?: number;
  ipd_reimbursement_price?: number;
  self_pay?: boolean;
  billing_status?: string;
  cancel_reason? :string;
  nutrition_unit_price?: number;	
	meta_data: PatientOrderNutritionViewModel;

	static mapFromViewModel(viewData: PatientOrderNutritionViewModel): PatientOrderNutritionFormGroupModel {
		const formData = new PatientOrderNutritionFormGroupModel();

		formData.order_item_id = viewData.order_item_id;
		formData.order_id = viewData.order_id;
		formData.nutrition_item = viewData.nutrition_item?.id;
		formData.nutrition_item_id = viewData.nutrition_item?.item_id;
		formData.nutrition_item_name = viewData.nutrition_item?.item_name_english;
    formData.nutrition_item_price = viewData?.price ?? 0;
		formData.nutrition_unit_name = viewData.nutrition_item?.unit_english_obj?.unit_english;
		formData.halal_status = viewData.nutrition_item?.halal_status;
		formData.total_calorie = sumBy(viewData.nutrition_item?.ingredient_list, item => item.calorie) ?? 0;
		formData.ingridient_list =
			viewData.nutrition_item?.ingredient_list?.map(
				row => `${row.ingredient_name} ${row?.calorie ? ` + ${row?.unit?.unit_english}` : ``}`
			) ?? [];
		formData.meal_group = viewData.meal_group?.id;
		formData.meal_group_name = viewData.meal_group?.name;
		formData.meal_sub_group = viewData.meal_sub_group?.id;
		formData.meal_sub_group_name = viewData.meal_sub_group?.name;
		formData.instruction = viewData.instruction;
		formData.order_item_status = viewData.order_item_status;
		formData.quantity = viewData.quantity;
		formData.price = viewData.price;
		formData.station_uuid = viewData.station_uuid;
		formData.station_name = viewData.station_name;
		formData.department_name = viewData.department_name;
		formData.created_by = viewData.created_by_name!;
		formData.ipd_order_type = viewData.ipd_order_type;
		formData.ipd_start_date = viewData.ipd_start_date;
		formData.ipd_start_time = viewData.ipd_start_time;
		formData.ipd_end_date = viewData.ipd_end_date;
		formData.ipd_note = viewData.ipd_note;
		if (viewData?.note) formData.ipd_note = viewData.note;
		formData.ipd_doctor_uuid = viewData.ipd_doctor_uuid;
		formData.ipd_is_on_behalf = viewData.ipd_is_on_behalf;
		formData.on_behalf_data = viewData.on_behalf;
    formData.item_opd_price = viewData.opd_price;
    formData.item_ipd_price = viewData.ipd_price;
    formData.self_pay = viewData.self_pay;
    formData.ipd_reimbursement_price = viewData.ipd_reimbursement_price;
    formData.opd_reimbursement_price = viewData.opd_reimbursement_price;
    formData.billing_status = viewData?.billing_status!?.name;
    formData.cancel_reason=viewData?.cancel_reason
    formData.nutrition_unit_price = viewData?.nutrition_unit_price		
		formData.meta_data = viewData;

		return formData;
	}
}

interface IPatientOrderNutritionForm {
	items: FormArray<FormGroup<PatientOrderNutritionFormGroup>> | PatientOrderNutritionFormGroupModel[] | null;
}

export class PatientOrderNutritionForm implements IPatientOrderNutritionForm {
	items = new FormArray<FormGroup<PatientOrderNutritionFormGroup>>([]);
}

export class PatientOrderNutritionFormModel implements IPatientOrderNutritionForm {
	items: PatientOrderNutritionFormGroupModel[];

	static mapFromViewModel(viewData: { items: IPatientOrderNutrition[] }): PatientOrderNutritionFormModel {
		const formData = new PatientOrderNutritionFormModel();

		formData.items = viewData.items.map(row => PatientOrderNutritionFormGroupModel.mapFromViewModel(row));

		return formData;
	}
}

export interface IPatientOrderNutritionInterface {
	order_item_id: number;
	order_id: number;
	nutrition_item: number;
	nutrition_item_id: string;
	nutrition_item_name: string;
  nutrition_item_price: number;
	nutrition_unit_name: string;
	total_calorie: number;
	halal_status: number;
	ingridient_list: string[];
	meal_group: number;
	meal_group_name: string;
	meal_sub_group: number;
	meal_sub_group_name: string;
	instruction: string;
	order_item_status: string;
	quantity: number;
	price: number;
	station_uuid?: string;
	station_name?: string;
	department_name?: string;
	created_by: string;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_is_on_behalf: boolean;
	ipd_doctor_uuid: string;
	is_reload?: boolean;
	item_opd_price?: number;
	item_ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	self_pay?: boolean;
	meta_data: PatientOrderNutritionViewModel;
}
