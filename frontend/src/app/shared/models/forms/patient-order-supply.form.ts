import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { IPatientOrderSupply } from "../interfaces/http/IPatientOrderSupply";
import { getCurrentLocalDateTime, getCurrentLocalTime } from "@shared/functions";
import { InventoryMasterBatchNoViewModel } from "../view/inventory-master-batch-no.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ICorpSupplyItem } from "../interfaces/http/ICorpSupplyItem";

export interface IPatientOrderSupplyForm {
	order_id: FormControl<number | null> | number | null;
	order_item_id: FormControl<number | null> | number | null;
	supply_master: FormControl<number | null> | number | null;
	supply_item_name: FormControl<string | null> | string | null;
	supply_item_id: FormControl<string | null> | string | null;
	supply_type: FormControl<number | null> | number | null;
	supply_type_name: FormControl<string | null> | string | null;
	supply_quantity: FormControl<number | null> | number | null;
	maximum_quantity: FormControl<number | null> | number | null;
	supply_quantity_name: FormControl<string | null> | string | null;
	instruction: FormControl<string | null> | string | null;
	instruction_local: FormControl<string | null> | string | null;
	outlet: FormControl<number | null> | number | null;
	outlet_name: FormControl<string | null> | string | null;
	outlet_Uuid?: FormControl<string | null> | string | null;
	price: FormControl<number | null> | number | null;
	supply_item_price: FormControl<number | null> | number | null;
	order_reason: FormControl<string | null> | string | null;
	order_alert: FormControl<number | null> | number | null;
	order_item_status: FormControl<string | null> | string | null;
	unit_id: FormControl<number | null> | number | null;
	created_by: FormControl<string | null> | string | null;
	ipd_order_type: FormControl<string | null> | string | null;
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
	meta_data: FormControl<IPatientOrderSupply | null> | IPatientOrderSupply | null;
	order_qty?: FormControl<number | null> | number | null;
	medical_package_item_id?: FormControl<number | null> | number | null;
  id?: FormControl<number | null> | number | null;
  unit?: FormControl<number | null> | number | null;
  selected_supply_item?:
		| FormControl<ICorpSupplyItem | null>
		| ICorpSupplyItem
		| null;
  batch?: FormControl<string[] | null> | string[] | null;
  batchLoading?: FormControl<boolean | null> | boolean | null;
  is_own_stock?: FormControl<boolean | null> | boolean | null;
  batch_options?: FormControl<AutoCompleteOption<InventoryMasterBatchNoViewModel>[] | null> | InventoryMasterBatchNoViewModel[] | null;

}

export class PatientOrderSupplyForm implements IPatientOrderSupplyForm {
	order_id = new FormControl<number | null>(null);
	order_item_id = new FormControl<number | null>(null);
	supply_master = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	supply_item_name = new FormControl<string | null>(null);
	supply_item_id = new FormControl<string | null>(null);
	supply_type = new FormControl<number | null>(null);
	supply_type_name = new FormControl<string | null>(null);
	supply_quantity = new FormControl<number | null>(null, [Validators.required]);
	maximum_quantity = new FormControl<number | null>(null);
	supply_quantity_name = new FormControl<string | null>(null);
	instruction = new FormControl<string | null>(null);
	instruction_local = new FormControl<string | null>(null);
	outlet = new FormControl<number | null>(null);
	outlet_name = new FormControl<string | null>(null);
	outlet_Uuid = new FormControl<string | null>(null);
	price = new FormControl<number | null>(0);
	supply_item_price = new FormControl<number | null>(0);
	order_reason = new FormControl<string | null>(null);
	order_alert = new FormControl<number | null>(null);
	order_item_status = new FormControl<string | null>(null);
	unit_id = new FormControl<number | null>(null);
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
	meta_data = new FormControl<IPatientOrderSupply | null>(null);
	order_qty = new FormControl<number | null>(null);
	medical_package_item_id = new FormControl<number | null>(null);
  id = new FormControl<number | null>(null);
  unit = new FormControl<number | null>(null);
  selected_supply_item = new FormControl<ICorpSupplyItem | null>(null);
  batch = new FormControl<string[] | null>(null);
  batchLoading = new FormControl<boolean | null>(false);
  is_own_stock = new FormControl<boolean | null>(null);
  batch_options = new FormControl<AutoCompleteOption<InventoryMasterBatchNoViewModel>[] | null>([]);
}

export class PatientOrderSupplyFormModel implements IPatientOrderSupplyForm {
	order_id: number;
	order_item_id: number;
	supply_master: number;
	supply_item_name: string;
	supply_item_id: string;
	supply_type: number;
	supply_type_name: string;
	supply_quantity: number;
	maximum_quantity: number;
	supply_quantity_name: string;
	instruction: string;
	instruction_local: string;
	outlet: number;
	outlet_name: string;
  outlet_Uuid?: string;
	supply_item_price: number;
	price: number;
	order_reason: string;
	order_alert: number;
	order_item_status: string;
	unit_id: number;
	created_by: string;
	ipd_order_type: string | any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	on_behalf_data?: any;
	item_opd_price?: number;
	item_ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	self_pay?: boolean;
	billing_status?: string;
	cancel_reason?: string;
	meta_data: IPatientOrderSupply;
	order_qty?: number;
	medical_package_item_id?: number | null;
  id?: number | null;
  selected_supply_item?: ICorpSupplyItem;
  batch?: string[];


	static mapFromViewModel(viewData: IPatientOrderSupply): PatientOrderSupplyFormModel {
		const formData = new PatientOrderSupplyFormModel();
		formData.order_id = viewData.order_id;
		formData.order_item_id = viewData.order_item_id;
		formData.supply_master = viewData.supply_master?.id;
		formData.supply_item_name = viewData.supply_master?.item_name_english;
		formData.supply_item_id = viewData.supply_master?.item_id;
		formData.supply_type = viewData?.supply_type?.id;
		formData.supply_type_name = viewData?.supply_type?.supply_type;
		formData.supply_quantity = viewData.patient_medical_package_items?.order_quantity ?? viewData.supply_quantity ?? 0;
		formData.maximum_quantity = viewData.supply_master?.maximum_quantity;
		formData.unit_id = viewData.unit_id?.id;
		formData.supply_quantity_name = viewData.unit_id?.unit_english;
		formData.instruction = viewData.instruction;
		formData.instruction_local = viewData.instruction_local;
		formData.outlet = viewData?.station_detail?.id;
		formData.outlet_name = viewData?.station_detail?.mso_facility_resource?.id;
		formData.price = viewData.price ?? viewData.supply_master?.pricing?.opd_price ?? 0;
		formData.supply_item_price = viewData.supply_master?.pricing?.opd_price ?? 0;
		formData.order_reason = viewData.order_reason;
		formData.order_alert = viewData.order_alert;
		formData.order_item_status = viewData.order_item_status;
		formData.created_by = viewData.created_by_name;
		formData.ipd_order_type = viewData.ipd_order_type;
		formData.ipd_start_date = viewData.ipd_start_date;
		formData.ipd_start_time = viewData.ipd_start_time;
		formData.ipd_end_date = viewData.ipd_end_date;
		formData.ipd_note = viewData.ipd_note;
		if (viewData?.note) formData.ipd_note = viewData.note;
		formData.ipd_doctor_uuid = viewData.ipd_doctor_uuid;
		formData.ipd_is_on_behalf = viewData.ipd_is_on_behalf;
		formData.on_behalf_data = viewData.on_behalf;
		formData.item_opd_price = viewData.item_opd_price;
		formData.item_ipd_price = viewData.item_ipd_price;
		formData.self_pay = viewData.self_pay ? true : false;
		formData.ipd_reimbursement_price = viewData.ipd_reimbursement_price;
		formData.opd_reimbursement_price = viewData.opd_reimbursement_price;
		formData.billing_status = viewData?.billing_status!?.name;
		formData.cancel_reason = viewData.cancel_reason;
		formData.meta_data = viewData;
		formData.order_qty = (viewData as any).remaining_quantity;
		formData.medical_package_item_id = viewData.patient_medical_package_items?.id;
    formData.id = viewData?.id;
    formData.selected_supply_item = viewData.supply_master;
    formData.batch = viewData.batch_infos.map(item => item.batch_no);
		return formData;

	}
}

export class IPatientOrderSupplyOrderFormInterface implements IPatientOrderSupplyForm {
	order_id: number;
	order_item_id: number;
	supply_master: number;
	supply_item_name: string;
	supply_item_id: string;
	supply_type: number;
	supply_type_name: string;
	supply_quantity: number;
	maximum_quantity: number;
	supply_quantity_name: string;
	instruction: string;
	instruction_local: string;
	outlet: number;
	outlet_name: string;
	supply_item_price: number;
	price: number;
	order_reason: string;
	order_alert: number;
	order_item_status: string;
	unit_id: number;
	created_by: string;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	is_reload?: boolean;
	item_opd_price?: number;
	item_ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	self_pay?: boolean;
	cancel_reason?: string;
	meta_data: IPatientOrderSupply;
	order_qty?: number;
	medical_package_item_id?: number | null;
}

interface IPatientOrderRadiologyOrderForm {
	items: FormArray<FormGroup<PatientOrderSupplyForm>> | PatientOrderSupplyFormModel[] | null;
}

export class PatientOrderSupplyOrderForm implements IPatientOrderRadiologyOrderForm {
	items = new FormArray<FormGroup<PatientOrderSupplyForm>>([]);
}

export class PatientOrderSupplyOrderFormModel implements IPatientOrderRadiologyOrderForm {
	items: PatientOrderSupplyFormModel[];

	static mapFromViewModel(viewData: { items: IPatientOrderSupply[] }): PatientOrderSupplyOrderFormModel {
		const formData = new PatientOrderSupplyOrderFormModel();

		formData.items = viewData.items.map(row => PatientOrderSupplyFormModel.mapFromViewModel(row));

		return formData;
	}
}
