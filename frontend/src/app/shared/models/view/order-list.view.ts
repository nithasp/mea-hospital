import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { formatDateTime, formatLocalDate, formatLocalDateTime, parseDate } from "@shared/functions/date.functions";
import { ICorpCatalogLabClass } from "../interfaces/http/ICorpCatalogLabClass";
import { ICorpPharmacyItem } from "../interfaces/http/ICorpPharmacyItem";
import { ICorpRadiologyItem } from "../interfaces/http/ICorpRadiologyItem";
import { ICorpSupplyItem } from "../interfaces/http/ICorpSupplyItem";
import { ICorpLabItemAndGroup } from "../interfaces/http/ICropLabOrderItem";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IModalityType } from "../interfaces/http/IModalityType";
import {
	IAutoChargeList,
	ICustomList,
	ILabOrderList,
	IMedicationOrderList,
	INutritionMealList,
	IPatientWorkListOrder,
	IProcedureServiceList,
	IRadiologyOrderList,
	ISupplyOrderList
} from "../interfaces/http/IOrderList";
import {
	IAlertReason,
	IMedicationDueForm,
	IMedicationPrescriptionTemplate
} from "../interfaces/http/IPatientOrderMedication";
import { IPatientOrderOutlet } from "../interfaces/http/IPatientOrderOutlet";
import { ISeverityEnum } from "../interfaces/http/ISeverityEnum";
import { ISupplyType } from "../interfaces/http/ISupplyType";
import { IUnit } from "../interfaces/http/IUnit";
import { ICorpServiceItem } from "../interfaces/http/ICorpServiceItem";
import { ICorpNutritionItem } from "../interfaces/http/ICorpNutritionItem";
import { IOnBehalf } from "../interfaces/http/IOnBehalf";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

export class OrderListViewModel extends ConcurrencyRequestV2 {
	order_no: number;
	patient_id: number;
	patient_uuid: string;
	doctor_id: number;
	doctor_uuid: string;
	visit_id: number;
	visit_uuid: string;
	department_id: number;
	department_uuid: string;
	patient_type: string;
	order_status: string;
	order_date: string;
	organization_uuid: string;
	hospital_uuid: string;
	patient_name?: string;
	doctor_name?: string;
	orderType?: string;
	station_uuid: string;
	station_name: string;
	favorite_name: any;
	is_favorite: boolean;
	radiology: WorkListOrderRadiologyViewModel[];
	lab: WorkListOrderLabViewModel[];
	procedure: any[];
	supply: any[];
	medication: WorkListOrderMedicationViewModel[];
	nutrition: any[];
	is_admission_order?: number;

	static mapFromHttpModel(httpData: IPatientWorkListOrder): OrderListViewModel {
		const viewData = new OrderListViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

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
		viewData.order_status = httpData.order_status;
		viewData.order_date = httpData.order_date;
		viewData.organization_uuid = httpData.organization_uuid;
		viewData.hospital_uuid = httpData.hospital_uuid;
		viewData.is_admission_order = httpData?.is_admission_order;
		viewData.radiology = httpData?.radiology
			? httpData.radiology.map(row => WorkListOrderRadiologyViewModel.mapFromHttpModel(row))
			: [];
		viewData.lab = httpData?.lab ? httpData.lab.map(row => WorkListOrderLabViewModel.mapFromHttpModel(row)) : [];
		viewData.procedure = httpData.service;
		viewData.supply = httpData.supply;
		viewData.orderType = httpData.orderType;
		viewData.medication = httpData?.medication
			? httpData.medication.map(row => WorkListOrderMedicationViewModel.mapFromHttpModel(row))
			: [];
		viewData.nutrition = httpData.nutrition;
		(viewData.patient_name = httpData?.patient_name), (viewData.doctor_name = httpData?.patient_admission.doctor_name);

		return viewData;
	}
}

export class WorkListOrderRadiologyViewModel extends ConcurrencyRequestV2 {
	order_type: IEnumData;
	start_date_time: string;
	end_date_time: string;
	off_date_time: string;
	off_by: string;
	is_opd_order: boolean;
	is_on_behalf: boolean;
	note: string;
	parent_order_no: number;
	acknowledge_status: number;
	radiology_test_status: number;
	order_id: number;
	order_item_id: number;
	instruction: string;
	instruction_local: string;
	order_item_status: string;
	price: number;
	order_reason: string;
	order_alert: number;
	modality: IModalityType;
	severity: ISeverityEnum;
	radiology_id: ICorpRadiologyItem;
	ipd_order_type: string;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	type: string;
	isOpd?: boolean;
	is_off: number;
	self_pay: boolean;
	item_ipd_price: number;
	ipd_reimbursement_price: number;
	totalReimbursementPrice: number;
	totalNonReimbursementPrice: number;
	qty: number;

	static mapFromHttpModel(httpData: IRadiologyOrderList): WorkListOrderRadiologyViewModel {
		const viewData = new WorkListOrderRadiologyViewModel();
		viewData.order_id = httpData.order_id;
		viewData.order_item_id = httpData.order_item_id;
		viewData.instruction = httpData.instruction;
		viewData.instruction_local = httpData.instruction_local;
		viewData.order_item_status = httpData.order_item_status;
		viewData.order_reason = httpData.order_reason;
		viewData.order_alert = httpData.order_alert;
		viewData.modality = httpData.modality;
		viewData.severity = httpData.severity;
		viewData.radiology_id = httpData.radiology_id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at ? formatLocalDate(httpData.created_at,  DATETIME_DISPLAY_FORMAT) :"";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.ipd_order_type = httpData?.order_type?.name;
		viewData.ipd_start_date = httpData?.ipd_start_date;
		viewData.ipd_start_time = httpData?.ipd_start_time;
		viewData.ipd_end_date = httpData?.ipd_end_date;
		viewData.ipd_note = httpData?.ipd_note;
		viewData.ipd_doctor_uuid = httpData?.ipd_doctor_uuid;
		viewData.ipd_is_on_behalf = httpData?.ipd_is_on_behalf;
		viewData.type = httpData?.type;
		viewData.isOpd = httpData?.isOpd;
		viewData.is_off = httpData?.is_off ?? 0;
		viewData.off_by = httpData?.off_by;
		viewData.off_date_time = httpData?.off_date_time
			? parseDate(httpData?.off_date_time, "DD-MM-YYYY HH:mm:ss", "DD-MM-YYYY HH:mm:ss")
			: "";
		viewData.note = httpData?.note;
		viewData.order_type = httpData.order_type;
		viewData.start_date_time = httpData?.start_date_time
			? parseDate(httpData?.start_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.end_date_time = httpData.end_date_time
			? parseDate(httpData.end_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.off_by = httpData.off_by;
		viewData.is_opd_order = httpData.is_opd_order;
		viewData.is_on_behalf = httpData.is_on_behalf;
		viewData.note = httpData.note;
		viewData.parent_order_no = httpData.parent_order_no;
		viewData.acknowledge_status = httpData.acknowledge_status;
		viewData.radiology_test_status = httpData.radiology_test_status;
		viewData.self_pay = httpData.self_pay ? true : false;
		viewData.item_ipd_price = httpData?.item_ipd_price;
		viewData.ipd_reimbursement_price = httpData.ipd_reimbursement_price;
		viewData.price = viewData.item_ipd_price ?? 0;
		if (viewData.self_pay) {
			viewData.totalReimbursementPrice = 0;
			viewData.totalNonReimbursementPrice = viewData.price;
		} else {
			viewData.totalReimbursementPrice = viewData.ipd_reimbursement_price ?? 0;
			viewData.totalNonReimbursementPrice = viewData.price - viewData.totalReimbursementPrice;
		}
		viewData.qty = httpData.radiology_item_quantity ?? 0;

		return viewData;
	}
}

export class WorkListOrderLabViewModel extends ConcurrencyRequestV2 {
	order_type: IEnumData;
	end_date_time: string;
	is_opd_order: boolean;
	parent_order_no: number;
	turn_around_unit_name: string;
	acknowledge_status: number;
	lab_test_status: number;
	order_id: number;
	lab_type: string;
	order_reason: string;
	order_alert: number;
	child_item: string[];
	instruction: string;
	instruction_local: string;
	order_item_id: number;
	order_item_status: string;
	turn_around_time: number;
	turn_around_time_unit: number;
	turn_around_time_unit_name: string;
	price: number;
	lab_item_id: ICorpLabItemAndGroup;
	lab_class_id: ICorpCatalogLabClass;
	outlet: IPatientOrderOutlet;
	severity: ISeverityEnum;
	ipd_order_type: string;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string | null;
	ipd_is_on_behalf: boolean | null;
	isOpd?: boolean;
	type: string;
	is_off?: number;
	off_by: string;
	off_date_time: string;
	start_date_time: string;
	note: string;
	self_pay: boolean;
	item_ipd_price: number;
	ipd_reimbursement_price: number;
	totalReimbursementPrice: number;
	totalNonReimbursementPrice: number;
	qty: number;

	static mapFromHttpModel(httpData: ILabOrderList): WorkListOrderLabViewModel {
		const viewData = new WorkListOrderLabViewModel();
		viewData.order_type = httpData.order_type;
		viewData.end_date_time = httpData.end_date_time
			? parseDate(httpData?.end_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.is_opd_order = httpData.is_opd_order;
		viewData.parent_order_no = httpData.parent_order_no;
		viewData.turn_around_unit_name = httpData.turn_around_unit_name;
		viewData.acknowledge_status = httpData.acknowledge_status;
		viewData.lab_test_status = httpData.lab_test_status;
		viewData.order_id = httpData.order_id;
		viewData.lab_type = httpData.lab_type;
		viewData.order_reason = httpData.order_reason;
		viewData.order_alert = httpData.order_alert;
		viewData.child_item = httpData.child_item;
		viewData.instruction = httpData.instruction;
		viewData.instruction_local = httpData.instruction_local;
		viewData.order_item_id = httpData.order_item_id;
		viewData.order_item_status = httpData.order_item_status;
		viewData.turn_around_time = httpData.turn_around_time;
		viewData.turn_around_time_unit = httpData.turn_around_time_unit;
		viewData.turn_around_time_unit_name = httpData.turn_around_time_unit_name;
		viewData.lab_item_id = httpData.lab_item_id ?? {};
		viewData.lab_class_id = httpData.lab_class_id ?? {};
		viewData.outlet = httpData.outlet;
		viewData.is_active = httpData.is_active;
		viewData.severity = httpData.severity;
		viewData.created_at = httpData.created_at ? formatLocalDate(httpData.created_at,  DATETIME_DISPLAY_FORMAT) :"";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatDateTime(httpData?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.ipd_order_type = httpData?.order_type?.name;
		viewData.ipd_start_date = httpData?.ipd_start_date;
		viewData.ipd_start_time = httpData?.ipd_start_time;
		viewData.ipd_end_date = httpData?.ipd_end_date;
		viewData.ipd_note = httpData?.ipd_note;
		viewData.ipd_doctor_uuid = httpData?.ipd_doctor_uuid;
		viewData.ipd_is_on_behalf = httpData?.ipd_is_on_behalf;
		viewData.isOpd = httpData?.isOpd;
		viewData.type = httpData?.type;
		viewData.is_off = httpData?.is_off ?? 0;
		viewData.off_by = httpData?.off_by;
		viewData.off_date_time = httpData?.off_date_time
			? parseDate(httpData?.off_date_time, "DD-MM-YYYY HH:mm:ss", "DD-MM-YYYY HH:mm:ss")
			: "";
		viewData.start_date_time = httpData?.start_date_time
			? parseDate(httpData?.start_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.note = httpData?.note;
		viewData.self_pay = httpData.self_pay ? true : false;
		viewData.item_ipd_price = httpData?.item_ipd_price;
		viewData.ipd_reimbursement_price = httpData.ipd_reimbursement_price;
		viewData.price = viewData.item_ipd_price ?? 0;
		if (viewData.self_pay) {
			viewData.totalReimbursementPrice = 0;
			viewData.totalNonReimbursementPrice = viewData.price;
		} else {
			viewData.totalReimbursementPrice = viewData.ipd_reimbursement_price ?? 0;
			viewData.totalNonReimbursementPrice = viewData.price - viewData.totalReimbursementPrice;
		}
		viewData.qty = httpData.lab_item_quantity ?? 0;

		return viewData;
	}
}

export class WorkListOrderMedicationViewModel extends ConcurrencyRequestV2 {
	order_type: IEnumData;
	end_date_time: string;
	is_opd_order: boolean;
	parent_order_no: number;
	turn_around_unit_name: string;
	acknowledge_status: number;
	check_in_by: string;
	check_in_status: string;
	pharmacy_status: IEnumData;
	order_item_id: number;
	medication_item_type: IEnumData;
	drug_item_id: ICorpPharmacyItem;
	prescription_item: IMedicationPrescriptionTemplate[];
	outlet_id: IPatientOrderOutlet;
	price: number;
	order_alert: number;
	order_item_status: string;
	order_id: number;
	item_id: number;
	due_medication_request: IMedicationDueForm;
	order_reason: IAlertReason[];
	psychotropic_consent: string;
	narcotic_consent: string;
	drug_consent: string;
	ipd_order_type: string;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string | null;
	ipd_is_on_behalf: boolean | null;
	isOpd?: boolean;
	type: string;
	is_off: number;
	off_by: string;
	off_by_name: string | null;
	off_date_time: string;
	start_date_time: string;
	note: string;
	check_in_staff_name: string;
	check_in_staff_uuid: string;
	on_behalf?: IOnBehalf;
	self_pay: boolean;
	item_ipd_price: number;
	ipd_reimbursement_price: number;
	totalReimbursementPrice: number;
	totalNonReimbursementPrice: number;
	total_quantity: number;
	parent_order_date_time: string;

	static mapFromHttpModel(httpData: IMedicationOrderList): WorkListOrderMedicationViewModel {
		const viewData = new WorkListOrderMedicationViewModel();
		viewData.order_type = httpData.order_type;
		viewData.end_date_time = httpData.end_date_time ? parseDate(httpData.end_date_time, "DD-MM-YYYY ,hh:mm a") : "";
		viewData.is_opd_order = httpData.is_opd_order;
		viewData.parent_order_no = httpData.parent_order_no;
		viewData.turn_around_unit_name = httpData.turn_around_unit_name;
		viewData.acknowledge_status = httpData.acknowledge_status;
		viewData.check_in_by = httpData.check_in_by;
		viewData.check_in_status = httpData.check_in_status;
		viewData.order_item_id = httpData.order_item_id;
		viewData.medication_item_type = httpData.medication_item_type;
		viewData.drug_item_id = httpData.drug_item_id;
		viewData.prescription_item = httpData.prescription_item;
		viewData.prescription_item.forEach(row => {
			if (!row?.conditions?.length)
				row.conditions = httpData.drug_item_id.prescription_templates.opd_prescription.prescription_conditions;
		});
		viewData.item_id = httpData.item_id;
		viewData.outlet_id = httpData.outlet_id;
		viewData.order_alert = httpData.order_alert;
		viewData.order_item_status = httpData.order_item_status;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDate(httpData.created_at,  DATETIME_DISPLAY_FORMAT) :"";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.order_id = httpData.order_id;
		viewData.due_medication_request = httpData.due_medication_request;
		viewData.order_reason = httpData?.order_reason_obj ?? [];

		viewData.order_id = httpData.order_id;
		viewData.due_medication_request = httpData.due_medication_request;
		viewData.psychotropic_consent = httpData.psychotropic_consent;
		viewData.narcotic_consent = httpData?.narcotic_consent;
		viewData.drug_consent = httpData?.drug_consent;
		viewData.ipd_order_type = httpData?.order_type?.name;
		viewData.ipd_start_date = httpData?.ipd_start_date;
		viewData.ipd_start_time = httpData?.ipd_start_time;
		viewData.ipd_end_date = httpData?.ipd_end_date;
		viewData.ipd_note = httpData?.ipd_note;
		viewData.ipd_doctor_uuid = httpData?.ipd_doctor_uuid;
		viewData.ipd_is_on_behalf = httpData?.ipd_is_on_behalf;
		viewData.isOpd = httpData?.isOpd;
		viewData.type = httpData?.type;
		viewData.is_off = httpData?.is_off ?? 0;
		viewData.off_by = httpData?.off_by;
		viewData.off_by_name = httpData?.off_by_name;
		viewData.off_date_time = httpData?.off_date_time
			? parseDate(httpData?.off_date_time, "DD-MM-YYYY HH:mm:ss", "DD-MM-YYYY HH:mm:ss")
			: "";
		viewData.start_date_time = httpData?.start_date_time
			? parseDate(httpData?.start_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.note = httpData?.note;
		viewData.pharmacy_status = httpData.pharmacy_status;
		viewData.check_in_staff_name = httpData.check_in_staff_name;
		viewData.check_in_staff_uuid = httpData.check_in_staff_uuid;
		viewData.on_behalf = httpData.on_behalf;
		viewData.self_pay = httpData.self_pay ? true : false;
		viewData.item_ipd_price = httpData?.item_ipd_price;
		viewData.ipd_reimbursement_price = httpData.ipd_reimbursement_price;
		viewData.total_quantity = httpData.prescription_item.reduce((total, item) => {
			return total + +item.medication_item_quantity;
		}, 0);
		viewData.price = (viewData.item_ipd_price ?? 0) * (viewData.total_quantity ?? 0);
		if (viewData.self_pay) {
			viewData.totalReimbursementPrice = 0;
			viewData.totalNonReimbursementPrice = viewData.price;
		} else {
			viewData.totalReimbursementPrice = (viewData.total_quantity ?? 0) * (viewData.ipd_reimbursement_price ?? 0);
			viewData.totalNonReimbursementPrice = viewData.price - viewData.totalReimbursementPrice;
		}
		viewData.parent_order_date_time = httpData?.parent_order_date_time
			? parseDate(httpData.parent_order_date_time, "", "DD-MM-YYYY HH:mm:ss")
			: "";

		return viewData;
	}
}

export class WorkListOrderSupplyViewModel extends ConcurrencyRequestV2 {
	order_type: IEnumData;
	start_date_time: string;
	end_date_time: string;
	item_name: string;
	order_by: string;
	qty: string;
	note: string;
	price: number;
	order_id: number;
	order_item_id: number;
	supply_master: ICorpSupplyItem;
	supply_type: ISupplyType;
	supply_quantity: number;
	instruction: string;
	instruction_local: string;
	outlet: IPatientOrderOutlet;
	order_reason: string;
	order_alert: number;
	order_item_status: string;
	unit_id: IUnit;
	ipd_order_type: string;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	type: string;
	start_date: string;
	isOpd?: boolean;
	is_off: number;
	off_by: string;
	off_date_time: string;
	pharmacy_status: IEnumData;
	acknowledge_status: number;
	self_pay: boolean;
	item_ipd_price: number;
	ipd_reimbursement_price: number;
	totalReimbursementPrice: number;
	totalNonReimbursementPrice: number;

	static mapFromHttpModel(httpData: ISupplyOrderList): WorkListOrderSupplyViewModel {
		const viewData = new WorkListOrderSupplyViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDate(httpData.created_at,  DATETIME_DISPLAY_FORMAT) :"";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.order_type = httpData.order_type;
		viewData.item_name = httpData.item_name;
		viewData.order_by = httpData.order_by;
		viewData.qty = httpData.qty;
		viewData.note = httpData.note;
		viewData.order_id = httpData.order_id;
		viewData.order_item_id = httpData.order_item_id;
		viewData.supply_master = httpData.supply_master;
		viewData.supply_type = httpData.supply_type;
		viewData.supply_quantity = httpData.supply_quantity;
		viewData.instruction = httpData.instruction;
		viewData.instruction_local = httpData.instruction_local;
		viewData.outlet = httpData.outlet;
		viewData.order_reason = httpData.order_reason;
		viewData.order_alert = httpData.order_alert;
		viewData.order_item_status = httpData.order_item_status;
		viewData.unit_id = httpData.unit_id;
		viewData.ipd_order_type = httpData.ipd_order_type;
		viewData.ipd_start_date = httpData.ipd_start_date;
		viewData.ipd_start_time = httpData.ipd_start_time;
		viewData.ipd_end_date = httpData.ipd_end_date;
		viewData.ipd_note = httpData.ipd_note;
		viewData.ipd_doctor_uuid = httpData.ipd_doctor_uuid;
		viewData.ipd_is_on_behalf = httpData.ipd_is_on_behalf;
		viewData.type = httpData.type;
		viewData.start_date = httpData.start_date;
		viewData.isOpd = httpData.isOpd;
		viewData.is_off = httpData.is_off;
		viewData.off_by = httpData.off_by;
		viewData.off_date_time = httpData?.off_date_time
			? parseDate(httpData?.off_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.start_date_time = httpData?.start_date_time
			? parseDate(httpData?.start_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.end_date_time = httpData.end_date_time
			? parseDate(httpData.end_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.pharmacy_status = httpData.pharmacy_status;
		viewData.acknowledge_status = httpData.acknowledge_status;
		viewData.self_pay = httpData.self_pay ? true : false;
		viewData.item_ipd_price = httpData?.item_ipd_price;
		viewData.ipd_reimbursement_price = httpData.ipd_reimbursement_price;
		viewData.price = (viewData.item_ipd_price ?? 0) * (viewData.supply_quantity ?? 0);
		if (viewData.self_pay) {
			viewData.totalReimbursementPrice = 0;
			viewData.totalNonReimbursementPrice = viewData.price;
		} else {
			viewData.totalReimbursementPrice = (viewData.supply_quantity ?? 0) * (viewData.ipd_reimbursement_price ?? 0);
			viewData.totalNonReimbursementPrice = viewData.price - viewData.totalReimbursementPrice;
		}

		return viewData;
	}
}

export class AutoChargeListViewModel extends ConcurrencyRequestV2 {
	order_type: IEnumData;
	charge_type: string;
	order_date_time: string;
	charge_details: number;
	note: string;
	acknowledge_status?: number;
	type?: any;

	static mapFromHttpModel(httpData: IAutoChargeList): AutoChargeListViewModel {
		const viewData = new AutoChargeListViewModel();

		viewData.id = httpData.id;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		viewData.order_date_time = formatLocalDateTime(httpData.order_date_time, "DD-MM-YYYY, hh:mm a") ?? "";
		viewData.charge_type = httpData.charge_type;
		viewData.charge_details = httpData.charge_details;
		viewData.type = httpData.type;
		viewData.note = httpData.note;
		viewData.acknowledge_status = httpData.acknowledge_status;
		return viewData;
	}
}

export class WorkListOrderProcedureServiceViewModel extends ConcurrencyRequestV2 {
	order_type: IEnumData;
	start_date_time: string;
	end_date_time: string;
	item_name: string;
	order_by: string;
	assign_to: string;
	qty: string;
	note: string;
	acknowledge_status?: number;
	service_done_status?: number;
	order_no: number;
	order_id: number;
	procedure_id: number;
	order_item_id: number;
	assigned_id: number;
	procedure_item_id: string;
	item_name_english: string;
	instruction: string;
	instruction_local: string;
	unit_id: IUnit;
	unit_name: string;
	severity: ISeverityEnum;
	price: number;
	procedure_item_price: number;
	order_item_status: string;
	diagnosis_obj: string[];
	start_date: string;
	start_time: string;
	duration: string;
	item_status: string;
	item_quantity: number;
	staff_uuid: string;
	staff_name: string;
	service_id: ICorpServiceItem;
	order_reason: string;
	order_alert: number;
	is_procedure: number;
	is_dental: number;
	ipd_order_type: string;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	type: string;
	isOpd?: boolean;
	is_off: number;
	off_by: string;
	off_date_time: string;
	cancel_reason: string;
	is_canceled: boolean;
	self_pay: boolean;
	item_ipd_price: number;
	ipd_reimbursement_price: number;
	totalReimbursementPrice: number;
	totalNonReimbursementPrice: number;

	static mapFromHttpModel(httpData: IProcedureServiceList): WorkListOrderProcedureServiceViewModel {
		const viewData = new WorkListOrderProcedureServiceViewModel();
		viewData.order_type = httpData.order_type;
		viewData.start_date_time = httpData?.start_date_time
			? parseDate(httpData?.start_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.end_date_time = httpData.end_date_time
			? parseDate(httpData.end_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.item_name = httpData.item_name;
		viewData.order_by = httpData.order_by;
		viewData.assign_to = httpData.assign_to;
		viewData.qty = httpData.qty;
		viewData.note = httpData.note;
		viewData.acknowledge_status = httpData.acknowledge_status;
		viewData.service_done_status = httpData.service_done_status;
		viewData.order_no = httpData.order_no;
		viewData.order_id = httpData.order_id;
		viewData.procedure_id = httpData.procedure_id;
		viewData.order_item_id = httpData.order_item_id;
		viewData.assigned_id = httpData.assigned_id;
		viewData.procedure_item_id = httpData.procedure_item_id;
		viewData.item_name_english = httpData.item_name_english;
		viewData.instruction = httpData.instruction;
		viewData.instruction_local = httpData.instruction_local;
		viewData.unit_id = httpData.unit_id;
		viewData.unit_name = httpData.unit_name;
		viewData.severity = httpData.severity;
		viewData.procedure_item_price = httpData.procedure_item_price;
		viewData.order_item_status = httpData.order_item_status;
		viewData.diagnosis_obj = httpData.diagnosis_obj;
		viewData.start_date = httpData.start_date;
		viewData.start_time = httpData.start_time;
		viewData.duration = httpData.duration;
		viewData.item_status = httpData.item_status;
		viewData.item_quantity = httpData.item_quantity;
		viewData.staff_uuid = httpData.staff_uuid;
		viewData.staff_name = httpData.staff_name;
		viewData.service_id = httpData.service_id;
		viewData.order_reason = httpData.order_reason;
		viewData.order_alert = httpData.order_alert;
		viewData.is_procedure = httpData.is_procedure;
		viewData.is_dental = httpData.is_dental;
		viewData.ipd_order_type = httpData.ipd_order_type;
		viewData.ipd_start_date = httpData.ipd_start_date;
		viewData.ipd_start_time = httpData.ipd_start_time;
		viewData.ipd_end_date = httpData.ipd_end_date;
		viewData.ipd_note = httpData.ipd_note;
		viewData.ipd_doctor_uuid = httpData.ipd_doctor_uuid;
		viewData.ipd_is_on_behalf = httpData.ipd_is_on_behalf;
		viewData.type = httpData.type;
		viewData.isOpd = httpData.isOpd;
		viewData.is_off = httpData.is_off;
		viewData.off_by = httpData.off_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.cancel_reason = httpData.cancel_reason;
		viewData.off_date_time = httpData?.off_date_time
			? parseDate(httpData?.off_date_time, "DD-MM-YYYY HH:mm:ss", "DD-MM-YYYY HH:mm:ss")
			: "";
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.created_at = httpData.created_at ? formatLocalDate(httpData.created_at,  DATETIME_DISPLAY_FORMAT) :"";
		viewData.is_canceled = httpData.is_cancelled;
		viewData.self_pay = httpData.self_pay ? true : false;
		viewData.item_ipd_price = httpData?.item_ipd_price;
		viewData.ipd_reimbursement_price = httpData.ipd_reimbursement_price;
		viewData.price = (viewData.item_ipd_price ?? 0) * (viewData.item_quantity ?? 0);
		if (viewData.self_pay) {
			viewData.totalReimbursementPrice = 0;
			viewData.totalNonReimbursementPrice = viewData.price;
		} else {
			viewData.totalReimbursementPrice = (viewData.item_quantity ?? 0) * (viewData.ipd_reimbursement_price ?? 0);
			viewData.totalNonReimbursementPrice = viewData.price - viewData.totalReimbursementPrice;
		}
		return viewData;
	}
}

export class WorkListOrderNutritionMealViewModel extends ConcurrencyRequestV2 {
	order_type: IEnumData;
	start_date_time: string;
	end_date_time: string;
	item_name: string;
	meal_group: IEnumData;
	meal_sub_group: IEnumData;
	order_by: string;
	note: string;
	acknowledge_status?: number;
	order_item_id: number;
	order_id: number;
	nutrition_item: ICorpNutritionItem;
	instruction: string;
	order_item_status: string;
	quantity: number;
	price: number;
	station_uuid?: string;
	station_name?: string;
	department_name?: string;
	ipd_order_type: string;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string;
	ipd_is_on_behalf: boolean;
	type: string;
	start_date: string;
	isOpd?: boolean;
	on_behalf?: { id_ulid: string };
	is_off: number;
	off_by: string;
	off_date_time: string;
	self_pay: boolean;
	item_ipd_price: number;
	ipd_reimbursement_price: number;
	totalReimbursementPrice: number;
	totalNonReimbursementPrice: number;

	static mapFromHttpModel(httpData: INutritionMealList): WorkListOrderNutritionMealViewModel {
		const viewData = new WorkListOrderNutritionMealViewModel();
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData.created_at ? formatLocalDate(httpData.created_at,  DATETIME_DISPLAY_FORMAT) :"";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.order_type = httpData.order_type;
		viewData.start_date_time = httpData?.start_date_time
			? parseDate(httpData?.start_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.end_date_time = httpData.end_date_time
			? parseDate(httpData.end_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.item_name = httpData.item_name;
		viewData.meal_group = httpData.meal_group;
		viewData.meal_sub_group = httpData.meal_sub_group;
		viewData.order_by = httpData.order_by;
		viewData.note = httpData.note;
		viewData.acknowledge_status = httpData.acknowledge_status;
		viewData.order_item_id = httpData.order_item_id;
		viewData.order_id = httpData.order_id;
		viewData.nutrition_item = httpData.nutrition_item;
		viewData.instruction = httpData.instruction;
		viewData.order_item_status = httpData.order_item_status;
		viewData.quantity = httpData.quantity;
		viewData.station_uuid = httpData.station_uuid;
		viewData.is_off = httpData?.is_off ?? 0;
		viewData.off_by = httpData?.off_by;
		viewData.off_date_time = httpData?.off_date_time
			? parseDate(httpData?.off_date_time, "DD-MM-YYYY HH:mm:ss", "DD-MM-YYYY HH:mm:ss")
			: "";
		viewData.station_name = httpData.station_name;
		viewData.department_name = httpData.department_name;
		viewData.ipd_order_type = httpData.ipd_order_type;
		viewData.ipd_start_date = httpData.ipd_start_date;
		viewData.ipd_start_time = httpData.ipd_start_time;
		viewData.ipd_end_date = httpData.ipd_end_date;
		viewData.ipd_note = httpData.ipd_note;
		viewData.ipd_doctor_uuid = httpData.ipd_doctor_uuid;
		viewData.ipd_is_on_behalf = httpData.ipd_is_on_behalf;
		viewData.type = httpData.type;
		viewData.start_date = httpData.start_date;
		viewData.isOpd = httpData.isOpd;
		viewData.on_behalf = httpData.on_behalf;
		viewData.self_pay = httpData.self_pay ? true : false;
		viewData.item_ipd_price = httpData?.item_ipd_price;
		viewData.ipd_reimbursement_price = httpData.ipd_reimbursement_price;
		viewData.price = (viewData.item_ipd_price ?? 0) * (viewData.quantity ?? 0);
		if (viewData.self_pay) {
			viewData.totalReimbursementPrice = 0;
			viewData.totalNonReimbursementPrice = viewData.price;
		} else {
			viewData.totalReimbursementPrice = (viewData.quantity ?? 0) * (viewData.ipd_reimbursement_price ?? 0);
			viewData.totalNonReimbursementPrice = viewData.price - viewData.totalReimbursementPrice;
		}
		return viewData;
	}
}

export class WorkListCustomViewModel extends ConcurrencyRequestV2 {
	order_type: IEnumData;
	start_date_time: string;
	end_date_time: string;
	order_by: string;
	assign_to: string;
	note: string;
	acknowledge_status?: number;
	is_off: number;
	off_date_time: string;
	off_by: string;
	is_opd_order: boolean;
	is_on_behalf: boolean;
	special_request: string;
	nurse_uuid: string;
	doctor_uuid: string;
	order_item_status: string;
	severity: ISeverityEnum;
	instruction: string;
	is_favourite: number;
	staff_uuid: string;
	staff_name: string;
	order_item_id: string;

	static mapFromHttpModel(httpData: ICustomList): WorkListCustomViewModel {
		const viewData = new WorkListCustomViewModel();
		viewData.is_active = httpData.is_active;
		viewData.id = httpData.id;
		viewData.created_at = httpData.created_at ? formatLocalDate(httpData.created_at,  DATETIME_DISPLAY_FORMAT) :"";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.order_type = httpData.order_type;
		viewData.start_date_time = httpData?.start_date_time
			? parseDate(httpData?.start_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.end_date_time = httpData.end_date_time
			? parseDate(httpData.end_date_time, "DD-MM-YYYY", "DD-MM-YYYY")
			: "";
		viewData.special_request = httpData.special_request;
		viewData.order_by = httpData.order_by;
		viewData.assign_to = httpData.assign_to;
		viewData.note = httpData.note;
		viewData.acknowledge_status = httpData.acknowledge_status;
		viewData.is_off = httpData.is_off;
		viewData.off_date_time = httpData?.off_date_time
			? parseDate(httpData?.off_date_time, "DD-MM-YYYY HH:mm:ss", "DD-MM-YYYY HH:mm:ss")
			: "";
		viewData.off_by = httpData.off_by;
		viewData.is_opd_order = httpData.is_opd_order;
		viewData.is_on_behalf = httpData.is_on_behalf;
		viewData.special_request = httpData.special_request;
		viewData.nurse_uuid = httpData.nurse_uuid;
		viewData.doctor_uuid = httpData.doctor_uuid;
		viewData.order_item_status = httpData.order_item_status;
		viewData.severity = httpData.severity;
		viewData.instruction = httpData.instruction;
		viewData.is_favourite = httpData.is_favourite;
		viewData.staff_uuid = httpData.staff_uuid;
		viewData.staff_name = httpData.staff_name;
		viewData.order_item_id = httpData.order_item_id;
		return viewData;
	}
}
