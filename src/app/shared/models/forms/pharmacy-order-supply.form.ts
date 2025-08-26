import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { IPatientOrderSupply } from "../interfaces/http/IPatientOrderSupply";
import { PharmacyOrderSupplyViewModel } from "../view/Pharmacy-order-supply.view";
import { IPharmacyOrderSupply } from "../interfaces/http/IPharmacyOrderSupply";
import {
	IPatientOrderSupplyForm,
	IPatientOrderSupplyOrderFormInterface,
	PatientOrderSupplyForm,
	PatientOrderSupplyFormModel
} from "./patient-order-supply.form";

interface IPharmacyOrderSupplyForm extends IPatientOrderSupplyForm {
	pharmacy_item_status: FormControl<string | null> | string | null;
	created_at: FormControl<string | null> | string | null;
	created_by: FormControl<string | null> | string | null;
	updated_at: FormControl<string | null> | string | null;
	updated_by: FormControl<string | null> | string | null;
	return_reason: FormControl<string | null> | string | null;
	return_quantity: FormControl<number | null> | number | null;
	old_outlet: FormControl<string | null> | string | null;
	start_date_time: FormControl<string | null> | string | null;
	end_date_time: FormControl<string | null> | string | null;
	is_off: FormControl<string | null> | string | null;
	off_date_time: FormControl<string | null> | string | null;
	off_by: FormControl<string | null> | string | null;
	on_behalf: FormControl<string | null> | string | null;
	ipd_doctor_uuid: string | FormControl<string | null> | null;
	can_revert_or_cancel: FormControl<boolean | null> | boolean | null;
}

export class PharmacyOrderSupplyForm extends PatientOrderSupplyForm implements IPharmacyOrderSupplyForm {
	pharmacy_item_status = new FormControl<string | null>(null);
	created_at = new FormControl<string | null>(null);
	updated_at = new FormControl<string | null>(null);
	updated_by = new FormControl<string | null>(null);
	return_reason = new FormControl<string | null>(null);
	return_quantity = new FormControl<number | null>(null);
	old_outlet = new FormControl<string | null>(null);
	start_date_time = new FormControl<string | null>(null);
	end_date_time = new FormControl<string | null>(null);
	is_off = new FormControl<string | null>(null);
	off_date_time = new FormControl<string | null>(null);
	off_by = new FormControl<string | null>(null);
	on_behalf = new FormControl<string | null>(null);
	can_revert_or_cancel = new FormControl<boolean | null>(null);
}

export class PharmacyOrderSupplyFormModel implements IPharmacyOrderSupplyForm {
	can_revert_or_cancel: boolean;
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
	pharmacy_item_status: string;
	created_at: string;
	created_by: string;
	updated_at: string;
	updated_by: string;
	return_reason: string;
	return_quantity: number;
	old_outlet: string;
	start_date_time: string;
	end_date_time: string;
	is_off: string;
	off_date_time: string;
	off_by: string;
	on_behalf: string;
	ipd_order_type: string;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	ipd_reimbursement_price?: number;
	opd_reimbursement_price?: number;
	self_pay?: boolean;
	item_ipd_price?: number;
	item_opd_price?: number;
	cancel_reason?: string;
	meta_data: IPatientOrderSupply;

	static mapFromViewModel(viewData: PharmacyOrderSupplyViewModel): PharmacyOrderSupplyFormModel {
		const formData = new PharmacyOrderSupplyFormModel();
		formData.order_id = viewData.order_id;
		formData.order_item_id = viewData.order_item_id;
		formData.supply_master = viewData.supply_master?.id;
		formData.supply_item_name = viewData.supply_master?.item_name_english;
		formData.supply_item_id = viewData.supply_master?.item_id;
		formData.supply_type = viewData?.supply_type?.id;
		formData.supply_type_name = viewData?.supply_type?.supply_type;
		formData.supply_quantity = viewData.supply_quantity;
		formData.maximum_quantity = viewData.supply_master?.maximum_quantity;
		formData.unit_id = viewData.unit_id?.id;
		formData.supply_quantity_name = viewData.unit_id?.unit_english;
		formData.instruction = viewData.instruction;
		formData.instruction_local = viewData.instruction_local;
		formData.outlet = viewData?.station_detail?.id;
		formData.outlet_name = viewData.station_detail.mso_facility_resource?.id;
		formData.price = viewData.price ?? viewData.supply_master?.pricing?.opd_price ?? 0;
		formData.supply_item_price = viewData.supply_master?.pricing?.opd_price ?? 0;
		formData.order_reason = viewData.order_reason;
		formData.order_alert = viewData.order_alert;
		formData.order_item_status = viewData.order_item_status;
		formData.pharmacy_item_status = viewData.pharmacy_status?.name ?? "";
		formData.created_at = viewData.created_at ?? "";
		formData.created_by = viewData.created_by_name ?? "";
		formData.updated_at = viewData.updated_at ?? "";
		formData.updated_by = viewData.updated_by_name ?? "";
		formData.return_reason = viewData.return_reason;
		formData.return_quantity = viewData.return_quantity;
		formData.old_outlet = viewData.old_outlet.outlet_id;
		formData.start_date_time = viewData.start_date_time;
		formData.end_date_time = viewData.end_date_time;
		formData.is_off = viewData.is_off;
		formData.off_date_time = viewData.off_date_time;
		formData.off_by = viewData.off_by;
		formData.on_behalf = viewData.on_behalf;
		formData.can_revert_or_cancel = viewData.can_revert_or_cancel;
		formData.item_ipd_price = viewData.ipd_price;
		formData.item_opd_price = viewData.opd_price;
		formData.self_pay = viewData.self_pay ? true : false;
		formData.ipd_reimbursement_price = viewData.ipd_reimbursement_price;
		formData.opd_reimbursement_price = viewData.opd_reimbursement_price;
		formData.cancel_reason = viewData.cancel_reason;
		formData.meta_data = viewData as any;

		return formData;
	}
}

export class IPharmacyOrderSupplyOrderFormInterface
	extends IPatientOrderSupplyOrderFormInterface
	implements IPharmacyOrderSupplyForm
{
	pharmacy_item_status: string;
	created_at: string;
	updated_at: string;
	updated_by: string;
	return_reason: string;
	return_quantity: number;
	old_outlet: string;
	start_date_time: string;
	end_date_time: string;
	is_off: string;
	off_date_time: string;
	off_by: string;
	on_behalf: string;
	can_revert_or_cancel: boolean;
}

interface IPharmacyOrderSupplyOrderForm {
	items: FormArray<FormGroup<PharmacyOrderSupplyForm>> | PharmacyOrderSupplyFormModel[] | null;
}

export class PharmacyOrderSupplyOrderForm implements IPharmacyOrderSupplyOrderForm {
	items = new FormArray<FormGroup<PharmacyOrderSupplyForm>>([]);
}

export class PharmacyOrderSupplyOrderFormModel implements IPharmacyOrderSupplyOrderForm {
	items: PharmacyOrderSupplyFormModel[];

	static mapFromViewModel(viewData: { items: PharmacyOrderSupplyViewModel[] }): PharmacyOrderSupplyOrderFormModel {
		const formData = new PharmacyOrderSupplyOrderFormModel();

		formData.items = viewData.items.map(row => PharmacyOrderSupplyFormModel.mapFromViewModel(row));

		return formData;
	}
}
