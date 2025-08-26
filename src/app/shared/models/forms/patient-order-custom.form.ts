import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { TIME_REGEX } from "@shared/constants/regexp";
import { formatDate, getCurrentLocalDateTime, getCurrentLocalTime } from "@shared/functions/date.functions";
import { ISeverityEnum } from "../interfaces/http/ISeverityEnum";
import { IEnumData } from "../interfaces/http/IEnumData";

interface IPatientOrderCustomForm {
	order_id: FormControl<number | null> | number | null;
	order_item_id: FormControl<number | null> | number | null;
	item_id: FormControl<number | null> | number | null;
	assigned_id: FormControl<string | null> | string | null;
	request: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	start_date: FormControl<string | null> | string | null;
	start_time: FormControl<string | null> | string | null;
	end_date: FormControl<string | null> | string | null;
	end_time: FormControl<string | null> | string | null;
	custom_item_id: FormControl<number | null> | number | null;
	order_item_status: FormControl<string | null> | string | null;
	order_reason: FormControl<string | null> | string | null;
	order_alert: FormControl<number | null> | number | null;
	order_type: FormControl<any | null> | any | null;
	doctor_uuid: FormControl<string | null> | string | null;
	is_on_behalf: FormControl<boolean | null> | boolean | null;
	created_by: FormControl<string | null> | string | null;
	on_behalf_data?: FormControl<any | null> | any | null;
	staff_uuid: FormControl<string | null> | string | null;
	staff_name: FormControl<string | null> | string | null;
	cancel_reason?: FormControl<string | null> | string | null;
	meta_data: FormControl<any | null> | any | null;
}

export class PatientOrderCustomForm implements IPatientOrderCustomForm {
	order_id = new FormControl<number | null>(null);
	order_item_id = new FormControl<number | null>(null);
	item_id = new FormControl<number | null>(null);
	assigned_id = new FormControl<string | null>(null);
	request = new FormControl<string | null>(null, Validators.required);
	note = new FormControl<string | null>(null);
	start_date = new FormControl<string | null>(getCurrentLocalDateTime(), {
		validators: [Validators.required],
		nonNullable: true
	});
	start_time = new FormControl<string | null>(getCurrentLocalTime("HH:mm"), {
		validators: [Validators.required],
		nonNullable: true
	});
	end_date = new FormControl<string | null>(null);
	end_time = new FormControl<string | null>(null);
	custom_item_id = new FormControl<number | null>(null);
	severity_id = new FormControl<number | null>(null);
	order_item_status = new FormControl<string | null>(null);
	order_reason = new FormControl<string | null>(null);
	order_alert = new FormControl<number | null>(null);
	order_type = new FormControl<any | null>(null);
	doctor_uuid = new FormControl<string | null>(null);
	is_on_behalf = new FormControl<boolean | null>(null);
	created_by = new FormControl<string | null>(null);
	on_behalf_data = new FormControl<any | null>(null);
	staff_uuid = new FormControl<string | null>(null);
	staff_name = new FormControl<string | null>(null);
	cancel_reason? = new FormControl<string | null>(null);
	meta_data = new FormControl<any | null>(null);
}

export class PatientOrderCustomFormGroupModel implements IPatientOrderCustomForm {
	order_id: number;
	order_item_id: number;
	item_id: number;
	assigned_id: string | null;
	request: string;
	note: string;
	start_date: string;
	start_time: string;
	end_date: string;
	end_time: string;
	custom_item_id: number;
	severity_id: number;
	order_item_status: string;
	order_reason: string;
	order_alert: number;
	order_type: string | any;
	doctor_uuid: string;
	is_on_behalf: boolean;
	created_by: string;
	on_behalf_data?: any;
	staff_uuid: string;
	staff_name: string;
	cancel_reason?: string;
	meta_data: any;

	static mapFromViewModel(viewData: any): PatientOrderCustomFormGroupModel {
		const formData = new PatientOrderCustomFormGroupModel();

		formData.order_id = viewData.order_id;
		formData.order_item_id = viewData.order_item_id;
		formData.item_id = viewData.order_item_id;
		formData.assigned_id = viewData.nurse_uuid;
		formData.request = viewData.request;
		formData.note = viewData.note;
		formData.start_date = viewData.start_date;
		formData.start_time = viewData.start_time;
		formData.end_date = viewData.end_date;
		formData.end_time = viewData.end_time;
		formData.custom_item_id = viewData.custom_item_id?.id;
		formData.severity_id = viewData.severity?.id;
		formData.order_item_status = viewData.order_item_status;
		formData.order_reason = viewData.order_reason;
		formData.order_alert = viewData.order_alert;
		formData.order_type = viewData.order_type;
		formData.doctor_uuid = viewData.doctor_uuid;
		formData.is_on_behalf = viewData.is_on_behalf;
		formData.created_by = viewData.created_by;
		formData.on_behalf_data = viewData.on_behalf_data;
		formData.staff_uuid = viewData.staff_uuid;
		formData.staff_name = viewData.staff_name;
		formData.cancel_reason = viewData?.cancel_reason;
		formData.meta_data = viewData;

		return formData;
	}
}

interface IPatientOrderCustomOrderForm {
	items: FormArray<FormGroup<PatientOrderCustomForm>> | PatientOrderCustomFormGroupModel[] | null;
}

export class PatientOrderCustomOrderForm implements IPatientOrderCustomOrderForm {
	items = new FormArray<FormGroup<PatientOrderCustomForm>>([]);
}

export class PatientOrderCustomFormModel implements IPatientOrderCustomOrderForm {
	items: PatientOrderCustomFormGroupModel[];

	static mapFromViewModel(viewData: { items: any[] }): PatientOrderCustomFormModel {
		const formData = new PatientOrderCustomFormModel();

		formData.items = viewData.items.map(row => PatientOrderCustomFormGroupModel.mapFromViewModel(row));

		return formData;
	}
}

export interface IPatientOrderCustomFormInterface {
	order_id: number;
	order_item_id: number;
	item_id: number;
	assigned_id: string | null;
	request: string | null;
	note?: string | null;
	start_date: string;
	start_time: string;
	end_date: string;
	end_time: string;
	custom_item_id: number;
	severity_id: number;
	order_item_status: string;
	order_reason: string;
	order_alert: number;
	order_type: any;
	doctor_uuid: string;
	is_on_behalf: boolean;
	special_request?: string;
	instruction?: any;
	type?: string;
	isOpd?: boolean;
	is_off?: number;
	ipd_order_type?: any;
	start_date_time?: any;
	end_date_time?: string;
	off_by?: string;
	off_by_name?: string | null;
	severity?: {
		severity_type?: any;
	};
	id?: any;
	staff_uuid: string;
	staff_name: string;
	cancel_reason?: string;
	off_date_time?: string;
	updated_at?: string;
	updated_by_name?: string;
	billing_status?: IEnumData;
	meta_data: any;
}
