import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { IPatientOrderProcedure } from "../interfaces/http/IPatientOrderProcedure";
import { TIME_REGEX } from "@shared/constants/regexp";
import {
	concatDateTime,
	formatDate,
	formatLocalDate,
	getCurrentLocalDateTime,
	getCurrentLocalTime,
	parseDate
} from "@shared/functions/date.functions";
import { IDiagnosisObj } from "../interfaces/http/ICorpServiceItem";
import { DATE_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

interface IPatientOrderProcedureForm {
	order_id: FormControl<number | null> | number | null;
	item_id: FormControl<number | null> | number | null;
	procedure_id: FormControl<number | null> | number | null;
	assigned_id: FormControl<string | null> | string | null;
	procedure_item_id: FormControl<string | null> | string | null;
	item_name_english: FormControl<string | null> | string | null;
	instruction: FormControl<string | null> | string | null;
	instruction_local: FormControl<string | null> | string | null;
	item_quantity: FormControl<number | null> | number | null;
	start_date: FormControl<string | null> | string | null;
	start_time: FormControl<string | null> | string | null;
	duration: FormControl<string | null> | string | null;
	item_status: FormControl<string | null> | string | null;
	unit_id: FormControl<number | null> | number | null;
	unit_name: FormControl<string | null> | string | null;
	severity_id: FormControl<number | null> | number | null;
	is_procedure: FormControl<number | boolean | null> | number | boolean | null;
	is_dental: FormControl<number | boolean | null> | number | boolean | null;
	procedure_item_price: FormControl<number | null> | number | null;
	price: FormControl<number | null> | number | null;
	order_item_status: FormControl<string | null> | string | null;
	diagnostic_items: FormControl<string[] | null> | string[] | null;
	staff_uuid: FormControl<string | null> | string | null;
	staff_name: FormControl<string | null> | string | null;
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
	on_behalf_data?: FormControl<any | null> | string | null;
	is_reload?: FormControl<boolean | null> | boolean | null;
	item_opd_price?: FormControl<number | null> | number | null;
	item_ipd_price?: FormControl<number | null> | number | null;
	opd_reimbursement_price?: FormControl<number | null> | number | null;
	ipd_reimbursement_price?: FormControl<number | null> | number | null;
	self_pay?: FormControl<boolean | null> | boolean | null;
	billing_status?: FormControl<string | null> | string | null;
	self_pay_price?: FormControl<number | null> | number | null;
	diagnosis_obj?: FormArray<FormGroup<DiagnosisForm>> | DiagnosisFormModel[] | null;
	cancel_reason?: FormControl<string | null> | string | null;
	meta_data: FormControl<IPatientOrderProcedure | null> | IPatientOrderProcedure | null;
	order_qty?: FormControl<number | null> | number | null;
	medical_package_item_id?: FormControl<number | null> | number | null;
  id?:FormControl<number | null> | number | null;
  unit?: FormControl<number | null> | number | null;
}

export class PatientOrderProcedureForm implements IPatientOrderProcedureForm {
	order_id = new FormControl<number | null>(null);
	order_item_id = new FormControl<number | null>(null);
	procedure_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	item_id = new FormControl<number | null>(null);
	assigned_id = new FormControl<string | null>(null);
	procedure_item_id = new FormControl<string | null>(null);
	item_name_english = new FormControl<string | null>(null);
	instruction = new FormControl<string | null>(null);
	instruction_local = new FormControl<string | null>(null);
	item_quantity = new FormControl<number | null>(1);
	start_date = new FormControl<string | null>(formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY"));
	start_time = new FormControl<string | null>("00:00", [Validators.pattern(TIME_REGEX)]);
	duration = new FormControl<string | null>("00:00", [Validators.pattern(TIME_REGEX)]);
	item_status = new FormControl<string | null>(null);
	unit_id = new FormControl<number | null>(null);
	unit_name = new FormControl<string | null>(null);
	severity_id = new FormControl<number | null>(null);
	is_procedure = new FormControl<number | boolean | null>(null);
	is_dental = new FormControl<number | boolean | null>(null);
	price = new FormControl<number | null>(0);
	procedure_item_price = new FormControl<number | null>(0);
	order_item_status = new FormControl<string | null>(null);
	diagnostic_items = new FormControl<string[] | null>([]);
	staff_uuid = new FormControl<string | null>(null);
	staff_name = new FormControl<string | null>(null);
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
	self_pay_price = new FormControl<number | null>(null);
	diagnosis_obj = new FormArray<FormGroup<DiagnosisForm>>([]);
	cancel_reason = new FormControl<string | null>(null);
	meta_data = new FormControl<IPatientOrderProcedure | null>(null);
	order_qty = new FormControl<number | null>(null);
	medical_package_item_id = new FormControl<number | null>(null);
  id = new FormControl<number | null>(null);
  unit = new FormControl<number | null>(null);
}

export class PatientOrderProcedureFormModel implements IPatientOrderProcedureForm {
	order_id: number;
	item_id: number;
	order_item_id: number;
	procedure_id: number;
	assigned_id: string | null;
	procedure_item_id: string;
	item_name_english: string;
	instruction: string;
	instruction_local: string;
	unit_id: number;
	start_date: string;
	start_time: string;
	duration: string;
	item_status: string;
	item_quantity: number;
	unit_name: string;
	severity_id: number;
	is_procedure: number | boolean;
	is_dental: number | boolean;
	price: number;
	procedure_item_price: number;
	order_item_status: string;
	diagnostic_items: string[];
	staff_uuid: string;
	staff_name: string;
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
	item_opd_price?: number;
	item_ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	self_pay?: boolean;
	billing_status?: string;
	diagnosis_obj?: DiagnosisFormModel[];
	cancel_reason?: string;
	meta_data: IPatientOrderProcedure;
	order_qty?: number;
	medical_package_item_id?: number | null;
  id?: number | null;

	static mapFromViewModel(viewData: IPatientOrderProcedure): PatientOrderProcedureFormModel {
		const formData = new PatientOrderProcedureFormModel();
		const formattedDate = parseDate(viewData.start_date, "DD-MM-yyyy", DATE_PAYLOAD_FORMAT);
		const startDateTime =
			viewData.start_date && viewData.start_time ? concatDateTime(formattedDate, viewData.start_time) : "";
		formData.order_id = viewData.order_id;
		formData.order_item_id = viewData.order_item_id;
		formData.item_id = viewData.order_item_id;
		formData.procedure_id = viewData.service_id?.id;
		formData.procedure_item_id = viewData.service_id?.item_id;
		formData.item_name_english = viewData.service_id?.item_name_english;
		formData.assigned_id = viewData.staff_uuid;
		formData.staff_uuid = viewData.staff_uuid;
		formData.staff_name = viewData.staff_name;
		formData.instruction = viewData.instruction ?? (viewData as any).instruction_english;
		formData.instruction_local = viewData.instruction_local;
		formData.unit_id = viewData.unit_id?.id;
		formData.unit_name = viewData.unit_id?.unit_english;
		formData.severity_id = viewData.severity?.id;
		formData.start_date = viewData.start_date ?? formatDate(getCurrentLocalDateTime(), "DD-MM-YYYY");
		formData.start_time = startDateTime ? formatLocalDate(startDateTime, TIME_PAYLOAD_FORMAT) : "";
		formData.duration = viewData.duration;
		formData.item_status = viewData.item_status;
		formData.is_procedure = viewData.service_id?.is_procedure;
		formData.is_dental = viewData.service_id?.is_dental;
		formData.item_quantity = viewData.patient_medical_package_items?.order_quantity ?? viewData.item_quantity ?? 0;
		formData.price = viewData.price ?? viewData.service_id?.pricing?.opd_price ?? 0;
		formData.procedure_item_price = viewData.service_id?.pricing?.opd_price ?? 0;
		formData.order_item_status = viewData.order_item_status;
		formData.diagnostic_items = viewData?.diagnosis_obj ? viewData.diagnosis_obj.map((item: any) => item.name) : [];
		formData.staff_uuid = viewData.staff_uuid;
		formData.staff_name = viewData.staff_name;
		formData.order_reason = viewData.order_reason;
		formData.order_alert = viewData.order_alert;
		formData.created_by = viewData.created_by_name;
		formData.ipd_order_type = viewData.ipd_order_type;
		formData.ipd_start_date = viewData.ipd_start_date;
		formData.ipd_start_time = viewData.ipd_start_time;
		formData.ipd_end_date = viewData.ipd_end_date;
		formData.ipd_note = viewData.ipd_note;
		if (viewData?.note) formData.ipd_note = viewData.note;
		formData.ipd_doctor_uuid = viewData.ipd_doctor_uuid;
		formData.ipd_is_on_behalf = viewData.ipd_is_on_behalf;
		formData.item_opd_price = viewData.item_opd_price;
		formData.item_ipd_price = viewData.item_ipd_price;
		formData.self_pay = viewData.self_pay;
		formData.ipd_reimbursement_price = viewData.ipd_reimbursement_price;
		formData.opd_reimbursement_price = viewData.opd_reimbursement_price;
		formData.billing_status = viewData?.billing_status!?.name;
		formData.diagnosis_obj =
			viewData?.service_id?.diagnosis_obj?.map(obj => DiagnosisFormModel.mapFromViewModel(obj)) ?? [];
		formData.cancel_reason = viewData.cancel_reason;
		formData.meta_data = viewData;
		formData.order_qty = (viewData as any).remaining_quantity;
    formData.medical_package_item_id = viewData.patient_medical_package_items?.id;
    formData.id = viewData.id;
		return formData;
	}
}

export interface IDiagnosisFormTemplate {
	medical_code_parent_obj_id: number;
	medical_code_parent_obj_code_name: string;
	medical_code_parent_obj_code_id: string;
	medical_code_child_obj_id: number;
	medical_code_child_code_id: string;
	medical_code_child_english_name: string;
}

export interface IDiagnosisForm {
	medical_code_parent_obj_id: FormControl<number | null> | number | null;
	medical_code_parent_obj_code_name: FormControl<string | null> | string | null;
	medical_code_parent_obj_code_id: FormControl<string | null> | string | null;
	medical_code_child_obj_id: FormControl<number | null> | number | null;
	medical_code_child_code_id: FormControl<string | null> | string | null;
	medical_code_child_english_name: FormControl<string | null> | string | null;
}

export class DiagnosisForm implements IDiagnosisForm {
	medical_code_parent_obj_id = new FormControl<number | null>(null);
	medical_code_parent_obj_code_name = new FormControl<string | null>(null);
	medical_code_parent_obj_code_id = new FormControl<string | null>(null);
	medical_code_child_obj_id = new FormControl<number | null>(null);
	medical_code_child_code_id = new FormControl<string | null>(null);
	medical_code_child_english_name = new FormControl<string | null>(null);
}

export class DiagnosisFormModel implements IDiagnosisForm {
	medical_code_parent_obj_id: number;
	medical_code_parent_obj_code_name: string;
	medical_code_parent_obj_code_id: string;
	medical_code_child_obj_id: number;
	medical_code_child_code_id: string;
	medical_code_child_english_name: string;

	static mapFromViewModel(viewData: IDiagnosisObj): DiagnosisFormModel {
		const formData = new DiagnosisFormModel();
		formData.medical_code_child_code_id = viewData?.medical_code_child_obj?.code_id;
		formData.medical_code_child_obj_id = viewData?.medical_code_child_obj?.id;
		formData.medical_code_child_english_name = viewData?.medical_code_child_obj?.english_name;
		formData.medical_code_parent_obj_id = viewData?.medical_code_parent_obj?.id;
		formData.medical_code_parent_obj_code_name = viewData?.medical_code_parent_obj?.code_name;
		formData.medical_code_parent_obj_code_id = viewData?.medical_code_parent_obj?.code_id;

		return formData;
	}
}

export interface IPatientOrderProcedureFormInterface {
	order_id: number;
	order_item_id: number;
	item_id: number;
	procedure_id: number;
	assigned_id: string | null;
	procedure_item_id: string;
	item_name_english: string;
	instruction: string;
	instruction_local: string;
	unit_id: number;
	unit_name: string;
	severity_id: number;
	is_procedure: number | boolean;
	is_dental: number | boolean;
	price: number;
	procedure_item_price: number;
	order_item_status: string;
	diagnostic_items: string[];
	start_date: string;
	start_time: string;
	duration: string;
	item_status: string;
	item_quantity: number;
	staff_uuid: string;
	staff_name: string;
	order_reason: string;
	order_alert: number;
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
	cancel_reason?: string;
	meta_data: IPatientOrderProcedure;
	order_qty?: number;
	medical_package_item_id?: number | null;
}

interface IPatientOrderProcedureOrderForm {
	items: FormArray<FormGroup<PatientOrderProcedureForm>> | PatientOrderProcedureFormModel[] | null;
}

export class PatientOrderProcedureOrderForm implements IPatientOrderProcedureOrderForm {
	items = new FormArray<FormGroup<PatientOrderProcedureForm>>([]);
}

export class PatientOrderProcedureOrderFormModel implements IPatientOrderProcedureOrderForm {
	items: PatientOrderProcedureFormModel[];

	static mapFromViewModel(viewData: { items: IPatientOrderProcedure[] }): PatientOrderProcedureOrderFormModel {
		const formData = new PatientOrderProcedureOrderFormModel();

		formData.items = viewData.items.map(row => PatientOrderProcedureFormModel.mapFromViewModel(row));

		return formData;
	}
}
