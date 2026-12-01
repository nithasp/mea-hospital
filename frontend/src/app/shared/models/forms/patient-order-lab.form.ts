import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { IPatientOrderLab } from "../interfaces/http/IPatientOrderLab";
import { getCurrentLocalDateTime, getCurrentLocalTime } from "@shared/functions";
import { PatientOrderLabViewModel } from "../view/patient-order-lab.view";

interface IPatientOrderLabForm {
	order_id: FormControl<number | null> | number | null;
	child_item: FormControl<string[] | null> | string[] | null;
	instruction: FormControl<string | null> | string | null;
	instruction_local: FormControl<string | null> | string | null;
	severity_id: FormControl<number | null> | number | null;
	order_item_id: FormControl<number | null> | number | null;
	order_item_status: FormControl<string | null> | string | null;
	lab_item_id: FormControl<number | null> | number | null;
	lab_item_name: FormControl<string | null> | string | null;
	lab_item_id_no: FormControl<string | null> | string | null;
	lab_class_id: FormControl<number | null> | number | null;
	lab_type: FormControl<string | null> | string | null;
	turn_around_time: FormControl<number | null> | number | null;
	turn_around_time_unit: FormControl<number | null> | number | null;
	turn_around_time_unit_name: FormControl<string | null> | string | null;
	outlet_id: FormControl<number | null> | number | null;
	outlet_name: FormControl<string | null> | string | null;
	price: FormControl<number | null> | number | null;
	order_reason: FormControl<string | null> | string | null;
	order_alert: FormControl<number | null> | number | null;
	lab_specimen_id: FormControl<number | null> | number | null;
	created_by: FormControl<string | null> | string | null;
	ipd_order_type: FormControl<any | null> | any | null;
	ipd_start_date: FormControl<string | null> | string | null;
	ipd_start_time: FormControl<string | null> | string | null;
	ipd_end_date: FormControl<string | null> | string | null;
	ipd_note: FormControl<string | null> | string | null;
	ipd_doctor_uuid: FormControl<string | null> | string | null;
	ipd_is_on_behalf: FormControl<boolean | null> | boolean | null;
	on_behalf_data?: FormControl<any | null> | any | null;
	is_reload?: FormControl<boolean | null> | boolean | null;
	total_quantity?: FormControl<number | null> | number | null;
	item_opd_price?: FormControl<number | null> | number | null;
	item_ipd_price?: FormControl<number | null> | number | null;
	opd_reimbursement_price?: FormControl<number | null> | number | null;
	ipd_reimbursement_price?: FormControl<number | null> | number | null;
	self_pay?: FormControl<boolean | null> | boolean | null;
	billing_status?: FormControl<string | null> | string | null;
	cancel_reason?: FormControl<string | null> | string | null;
	self_pay_price?: FormControl<number | null> | number | null;
	lab_item_quantity?: FormControl<number | null> | number | null;
	lab_item_unit_price?: FormControl<number | null> | number | null;
	meta_data: FormControl<PatientOrderLabViewModel | null> | PatientOrderLabViewModel | null;
	order_qty?: FormControl<number | null> | number | null;
	medical_package_item_id?: FormControl<number | null> | number | null;
  unit?: FormControl<number | null> | number | null;
  id?: FormControl<number | null> | number | null;
}

export class PatientOrderLabForm implements IPatientOrderLabForm {
	order_id = new FormControl<number | null>(null);
	child_item = new FormControl<string[] | null>(null);
	instruction = new FormControl<string | null>(null);
	instruction_local = new FormControl<string | null>(null);
	severity_id = new FormControl<number | null>(null);
	order_item_status = new FormControl<string | null>(null);
	order_item_id = new FormControl<number | null>(null);
	lab_item_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	lab_item_name = new FormControl<string | null>(null);
	lab_item_id_no = new FormControl<string | null>(null);
	lab_class_id = new FormControl<number | null>(null);
	lab_type = new FormControl<string | null>(null);
	turn_around_time = new FormControl<number | null>(null);
	turn_around_time_unit = new FormControl<number | null>(null);
	turn_around_time_unit_name = new FormControl<string | null>(null);
	outlet_id = new FormControl<number | null>(null);
	outlet_name = new FormControl<string | null>(null);
	price = new FormControl<number | null>(0);
	order_reason = new FormControl<string | null>(null);
	order_alert = new FormControl<number | null>(null);
	lab_specimen_id = new FormControl<number | null>(null);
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
	cancel_reason = new FormControl<string | null>(null);
	self_pay_price = new FormControl<number | null>(null);
	lab_item_quantity = new FormControl<number | null>(null);
	lab_item_unit_price = new FormControl<number | null>(null);
	meta_data = new FormControl<PatientOrderLabViewModel | null>(null);
	order_qty = new FormControl<number | null>(null);
	medical_package_item_id = new FormControl<number | null>(null);
  unit = new FormControl<number | null>(null);
  id = new FormControl<number | null>(null);
}

export class PatientOrderLabFormModel implements IPatientOrderLabForm {
	order_id: number;
	child_item: string[];
	instruction: string;
	instruction_local: string;
	severity_id: number;
	lab_item_id: number;
	lab_item_name: string;
	lab_item_id_no: string;
	lab_class_id: number;
	lab_type: string;
	order_item_id: number;
	order_item_status: string;
	turn_around_time: number;
	turn_around_time_unit: number;
	turn_around_time_unit_name: string;
	outlet_id: number;
	outlet_name: string;
	price: number;
	order_reason: string;
	order_alert: number;
	lab_specimen_id: number;
	created_by: string;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string | null;
	ipd_is_on_behalf: boolean | null;
	on_behalf_data?: any;
	item_opd_price?: number;
	item_ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	self_pay?: boolean;
	billing_status?: string;
	cancel_reason?: string;
	lab_item_quantity?: number;
	lab_item_unit_price?: number;
	meta_data: PatientOrderLabViewModel;
	order_qty?: number;
	medical_package_item_id?: number | null;
  unit?: number

	static mapFromViewModel(viewData: PatientOrderLabViewModel): PatientOrderLabFormModel {
		const formData = new PatientOrderLabFormModel();

		formData.order_id = viewData.order_id;

		formData.child_item = viewData.lab_item_id?.lab_group_items_obj
			? viewData.lab_item_id.lab_group_items_obj.map((item: any) => item.item_name_english)
			: [];
		formData.instruction = viewData.instruction;
		formData.instruction_local = viewData.instruction_local;
		formData.severity_id = viewData.severity?.id;
		formData.lab_item_id = viewData.lab_item_id?.id;
		formData.lab_class_id = viewData.lab_class_id?.id;
		formData.lab_item_id_no = viewData.lab_item_id?.item_id;
		formData.lab_item_name = viewData.lab_item_id?.item_name_english;
		formData.lab_type = viewData?.lab_type ?? "item";
		formData.order_item_status = viewData.order_item_status;
		formData.order_item_id = viewData.order_item_id;
		formData.turn_around_time = viewData.turn_around_time;
		formData.turn_around_time_unit = viewData.turn_around_time_unit;
		formData.turn_around_time_unit_name = viewData.turn_around_time_unit_name;
		formData.price = viewData.price ?? viewData.lab_item_id?.pricing?.opd_price ?? 0;
		formData.outlet_id = viewData.outlet?.id;
		formData.outlet_name = viewData.outlet?.outlet_id;
		formData.order_reason = viewData.order_reason;
		formData.order_alert = viewData.order_alert;
		formData.lab_specimen_id = viewData.lab_item_id?.specimen.id;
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
		formData.cancel_reason = viewData?.cancel_reason;
		formData.lab_item_quantity = viewData.patient_medical_package_items?.order_quantity ?? viewData?.lab_item_quantity ?? 0;
		formData.lab_item_unit_price = viewData?.lab_item_unit_price;
		formData.meta_data = viewData;
		formData.order_qty = (viewData as any).remaining_quantity;
    formData.medical_package_item_id = viewData.patient_medical_package_items?.id;

		return formData;
	}
}
export interface IPatientOrderLabFormInterface {
	order_id: number;
	child_item: string[];
	instruction: string;
	instruction_local: string;
	severity_id: number;
	lab_item_id: number;
	lab_item_name: string;
	lab_item_id_no: string;
	lab_class_id: number;
	lab_type: string;
	order_item_id: number;
	order_item_status: string;
	turn_around_time: number;
	turn_around_time_unit: number;
	turn_around_time_unit_name: string;
	outlet_id: number;
	outlet_name: string;
	price: number;
	order_alert: number;
	order_reason: string;
	lab_specimen_id: number;
	created_by: string;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string | null;
	ipd_is_on_behalf: boolean | null;
	is_reload?: boolean | null;
	item_opd_price?: number;
	item_ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	self_pay?: boolean;
	meta_data: PatientOrderLabViewModel;
	order_qty?: number;
	medical_package_item_id?: number | null;
}

interface IPatientOrderLabOrderForm {
	items: FormArray<FormGroup<PatientOrderLabForm>> | PatientOrderLabFormModel[] | null;
}

export class PatientOrderLabOrderForm implements IPatientOrderLabOrderForm {
	items = new FormArray<FormGroup<PatientOrderLabForm>>([]);
}

export class PatientOrderLabOrderFormModel implements IPatientOrderLabOrderForm {
	items: PatientOrderLabFormModel[];

	static mapFromViewModel(viewData: { items: IPatientOrderLab[] }): PatientOrderLabOrderFormModel {
		const formData = new PatientOrderLabOrderFormModel();

		formData.items = viewData.items.map(row => PatientOrderLabFormModel.mapFromViewModel(row));

		return formData;
	}
}
