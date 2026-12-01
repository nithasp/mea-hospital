import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { IPatientOrderRadiology } from "../interfaces/http/IPatientOrderRadiology";
import { PatientOrderRadiologyViewModel } from "../view/patient-order-radiology.view";
import { getCurrentLocalDateTime, getCurrentLocalTime } from "@shared/functions";

interface IPatientOrderRadiologyForm {
	order_id: FormControl<number | null> | number | null;
	order_item_id: FormControl<number | null> | number | null;
	instruction: FormControl<string | null> | string | null;
	instruction_local: FormControl<string | null> | string | null;
	modality_id: FormControl<number | null> | number | null;
	modality_name: FormControl<string | null> | string | null;
	severity_id: FormControl<number | null> | number | null;
	radiology_id: FormControl<number | null> | number | null;
	radiology_item_id: FormControl<string | null> | string | null;
	radiology_item_name: FormControl<string | null> | string | null;
	order_item_status: FormControl<string | null> | string | null;
	price: FormControl<number | null> | number | null;
	order_reason: FormControl<string | null> | string | null;
	order_alert: FormControl<number | null> | number | null;
	created_by: FormControl<string | null> | string | null;
	ipd_order_type: FormControl<string | null> | string | null;
	ipd_start_date: FormControl<string | null> | string | null;
	ipd_start_time: FormControl<string | null> | string | null;
	ipd_end_date: FormControl<string | null> | string | null;
	ipd_note: FormControl<string | null> | string | null;
	ipd_doctor_uuid: FormControl<string | null> | string | null;
	ipd_is_on_behalf: FormControl<boolean | null> | boolean | null;
	on_behalf?: FormControl<any | null> | string | null;
  radiology_item_quantity?:FormControl<number | null> | number | null;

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
	meta_data: FormControl<PatientOrderRadiologyViewModel | null> | PatientOrderRadiologyViewModel | null;
	order_qty?: FormControl<number | null> | number | null;
	medical_package_item_id?: FormControl<number | null> | number | null;
  unit?: FormControl<number | null> | number | null;
}

export class PatientOrderRadiologyForm implements IPatientOrderRadiologyForm {
	order_id = new FormControl<number | null>(null);
	order_item_id = new FormControl<number | null>(null);
	instruction = new FormControl<string | null>(null);
	instruction_local = new FormControl<string | null>(null);
	modality_id = new FormControl<number | null>(null);
	modality_name = new FormControl<string | null>(null);
	severity_id = new FormControl<number | null>(null);
	radiology_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	radiology_item_id = new FormControl<string | null>(null);
	radiology_item_name = new FormControl<string | null>(null);
	order_item_status = new FormControl<string | null>(null);
	price = new FormControl<number | null>(0);
	order_reason = new FormControl<string | null>(null);
	order_alert = new FormControl<number | null>(null);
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
  radiology_item_unit_price = new FormControl<number | null>(null);
  radiology_item_quantity = new FormControl<number | null>(null);
	meta_data = new FormControl<PatientOrderRadiologyViewModel | null>(null);
	order_qty = new FormControl<number | null>(null);
	medical_package_item_id = new FormControl<number | null>(null);
  unit = new FormControl<number | null>(null);
}

export class PatientOrderRadiologyFormModel implements IPatientOrderRadiologyForm {
	order_id: number;
	order_item_id: number;
	instruction: string;
	instruction_local: string;
	modality_id: number;
	modality_name: string;
	severity_id: number;
	radiology_id: number;
	radiology_item_id: string;
	radiology_item_name: string;
	order_item_status: string;
	price: number;
	order_reason: string;
	order_alert: number;
  created_by: string;
  ipd_order_type: any;
  ipd_start_date: string;
  ipd_start_time: string;
  ipd_end_date: string;
  ipd_note: string;
  ipd_doctor_uuid : string;
  ipd_is_on_behalf: boolean;
  on_behalf_data?:any;
  item_opd_price?: number;
  item_ipd_price?: number;
  opd_reimbursement_price?: number;
  ipd_reimbursement_price?: number;
  self_pay?: boolean;
  billing_status?: string;
  cancel_reason?: string ;
  radiology_item_unit_price?: number;
  radiology_item_quantity?: number;
	meta_data: PatientOrderRadiologyViewModel;
  order_qty?: number;
  medical_package_item_id?: number | null;
  unit?: number;

	static mapFromViewModel(viewData: PatientOrderRadiologyViewModel): PatientOrderRadiologyFormModel {
		const formData = new PatientOrderRadiologyFormModel();

		formData.order_id = viewData.order_id;
		formData.order_item_id = viewData.order_item_id;
		formData.instruction = viewData.instruction;
		formData.instruction_local = viewData.instruction_local;
		formData.modality_id = viewData.modality?.id;
		formData.modality_name = viewData.modality?.modality_name;
		formData.severity_id = viewData.severity?.id;
		formData.radiology_id = viewData.radiology_id?.id;
		formData.radiology_item_id = viewData.radiology_id?.item_id;
		formData.radiology_item_name = viewData.radiology_id?.item_name_english;
		formData.order_item_status = viewData.order_item_status;
		formData.price = viewData.price ?? viewData.radiology_id?.pricing?.opd_price ?? 0;
		formData.order_reason = viewData.order_reason;
		formData.order_alert = viewData.order_alert;
    formData.created_by = viewData.created_by_name ?? '';
    formData.ipd_order_type = viewData.ipd_order_type;
    formData.ipd_start_date = viewData.ipd_start_date;
    formData.ipd_start_time = viewData.ipd_start_time;
    formData.ipd_end_date = viewData.ipd_end_date;
    formData.ipd_note = viewData.ipd_note;
	if(viewData?.note) formData.ipd_note = viewData.note;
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
    formData.radiology_item_unit_price = viewData?.radiology_item_unit_price
    formData.radiology_item_quantity = viewData.patient_medical_package_items?.order_quantity ?? viewData?.radiology_item_quantity ?? 0;
	  formData.meta_data = viewData;
    formData.order_qty = (viewData as any).remaining_quantity;
    formData.medical_package_item_id = viewData.patient_medical_package_items?.id;
		return formData;
	}
}

export interface IPatientOrderRadiologyFormInterface {
	order_item_id: number;
	order_id: number;
	instruction: string;
	instruction_local: string;
	modality_id: number;
	modality_name: string;
	severity_id: number;
	radiology_id: number;
	radiology_item_id: string;
	radiology_item_name: string;
	order_item_status: string;
	price: number;
	order_reason: string;
	order_alert: number;
	created_by: string;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	is_reload?: boolean;
	meta_data: PatientOrderRadiologyViewModel;
	order_qty?: number;
  medical_package_item_id?: number | null;
}

interface IPatientOrderRadiologyOrderForm {
	items: FormArray<FormGroup<PatientOrderRadiologyForm>> | PatientOrderRadiologyFormModel[] | null;
}

export class PatientOrderRadiologyOrderForm implements IPatientOrderRadiologyOrderForm {
	items = new FormArray<FormGroup<PatientOrderRadiologyForm>>([]);
}

export class PatientOrderRadiologyOrderFormModel implements IPatientOrderRadiologyOrderForm {
	items: PatientOrderRadiologyFormModel[];

	static mapFromViewModel(viewData: { items: IPatientOrderRadiology[] }): PatientOrderRadiologyOrderFormModel {
		const formData = new PatientOrderRadiologyOrderFormModel();

		formData.items = viewData.items.map(row => PatientOrderRadiologyFormModel.mapFromViewModel(row));

		return formData;
	}
}
