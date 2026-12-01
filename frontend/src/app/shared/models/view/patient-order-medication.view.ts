import { concatDateTime, formatLocalDate, formatLocalDateTime, formatTime, parseAndFormatOrderDate, parseDate } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpPharmacyItem } from "../interfaces/http/ICorpPharmacyItem";
import {
	IAlertReason,
	IMedicationDueForm,
	IMedicationPrescriptionTemplate,
	IPatientOrderMedication
} from "../interfaces/http/IPatientOrderMedication";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IPatientOrderOutlet, IPatientOrderStationOutlet } from "../interfaces/http/IPatientOrderOutlet";
import {
	DATE_PAYLOAD_FORMAT,
	DATETIME_DISPLAY_FORMAT,
	DATETIME_PAYLOAD_FORMAT,
	DAYJS_DATE_FORMAT,
  TIME_RESPONSE_FORMAT
} from "@shared/constants/date-time";
import { IActiveMedicalPackage } from "../interfaces/http/IPatientActiveMedicalPackage";
import { IBatchInfo } from "../interfaces/http/IInventoryBatchNo";

export class PatientOrderMedicationViewModel extends ConcurrencyRequestV2 {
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
	ipd_order_type: IEnumData;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	end_date_time?: string;
	ipd_note: string;
	ipd_doctor_uuid: string | null;
	ipd_is_on_behalf: boolean | null;
	isOpd?: boolean;
	type: string;
	is_off: number;
	off_by: string;
	off_date_time: string;
	start_date_time: string;
	note: string;
	on_behalf?: boolean;
	self_pay?: boolean;
	opd_price?: number;
	ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	medication_item_quantity?: number;
	total_quantity?: number;
	cancel_reason?: string;
	parent_order_date_time?: string;
	billing_status?: IEnumData;
	pharmacy_status: IEnumData;
	off_by_name: string | null;
	patient_medical_package_items?: IActiveMedicalPackage | null;
  non_formulary_item_id: number ;
  non_formulary_item_status: string;
  batch_list: IBatchInfo[];
  station_detail: IPatientOrderStationOutlet;

	static mapFromHttpModel(httpData: IPatientOrderMedication): PatientOrderMedicationViewModel {
		const viewData = new PatientOrderMedicationViewModel();

		viewData.order_item_id = httpData.order_item_id;
		viewData.medication_item_type = httpData.medication_item_type;
		viewData.drug_item_id = httpData.drug_item_id;
		viewData.prescription_item = httpData.prescription_item;
		viewData.prescription_item.forEach(row => {
			if (!row?.conditions?.length)
				row.conditions = httpData.drug_item_id.prescription_templates.opd_prescription.prescription_conditions;
			row.intake_text = "";
			row.intake_text_local = "";
			(row.intake_options ?? []).forEach((intake, index) => {
				row.intake_text += intake.intake_option_id?.option_name
					? intake.intake_option_id?.option_name + (index < row.intake_options.length - 1 ? ", " : "")
					: "";
				row.intake_text_local += intake.intake_option_id?.option_name_local
					? intake.intake_option_id?.option_name_local + (index < row.intake_options.length - 1 ? ", " : "")
					: "";
			});
		});
		viewData.item_id = httpData.item_id;
		viewData.outlet_id = httpData.outlet_id;
		viewData.price = httpData.price;
		viewData.order_alert = httpData.order_alert;
		viewData.order_item_status = httpData.order_item_status;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? parseDate(httpData.created_at, "", "DD-MM-YYYY HH:mm:ss") : "";
		viewData.created_by = httpData.created_by_name;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData.updated_at, DATETIME_DISPLAY_FORMAT) : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.order_id = httpData.order_id;
		viewData.due_medication_request = httpData.due_medication_request;
		viewData.order_reason = httpData?.order_reason_obj ?? [];
		viewData.psychotropic_consent = httpData.psychotropic_consent;
		viewData.narcotic_consent = httpData?.narcotic_consent;
		viewData.drug_consent = httpData?.drug_consent;
		viewData.ipd_order_type = httpData?.order_type;
		viewData.ipd_start_date = httpData?.ipd_start_date;
		viewData.ipd_start_time = httpData?.ipd_start_time;
		viewData.ipd_end_date = httpData?.ipd_end_date;
		viewData.end_date_time = httpData?.end_date_time;
		viewData.ipd_note = httpData?.ipd_note;
		viewData.ipd_doctor_uuid = httpData?.ipd_doctor_uuid;
		viewData.ipd_is_on_behalf = httpData?.ipd_is_on_behalf;
		viewData.isOpd = httpData?.isOpd;
		viewData.type = httpData?.type;
		viewData.is_off = httpData?.is_off ?? 0;
		viewData.off_by = httpData?.off_by;
		viewData.off_by_name = httpData?.off_by_name;
		viewData.off_date_time = parseAndFormatOrderDate(httpData?.off_date_time as string, DATETIME_PAYLOAD_FORMAT) ?? "";
    const formattedDate= parseDate(httpData.start_date_time, DAYJS_DATE_FORMAT,DATE_PAYLOAD_FORMAT)
    const formattedTime= formatTime(httpData?.start_date_time?.split(" ")[1], TIME_RESPONSE_FORMAT)
    viewData.start_date_time=formatLocalDate(concatDateTime(formattedDate,formattedTime),DATETIME_DISPLAY_FORMAT)
		viewData.note = httpData?.note;
		viewData.on_behalf = httpData?.on_behalf ?? null;
		viewData.self_pay = httpData?.self_pay ? true : false;
		viewData.opd_price = httpData?.item_opd_price;
		viewData.ipd_price = httpData?.item_ipd_price;
		viewData.opd_reimbursement_price = httpData?.opd_reimbursement_price;
		viewData.ipd_reimbursement_price = httpData?.ipd_reimbursement_price;
		viewData.total_quantity = httpData.prescription_item.reduce((total, item) => {
			return total + +item.medication_item_quantity;
		}, 0);
		viewData.medication_item_quantity = httpData?.medication_item_quantity;
		viewData.cancel_reason = httpData?.cancel_reason;
		viewData.parent_order_date_time = httpData?.parent_order_date_time
			? parseDate(httpData.parent_order_date_time, "", "DD-MM-YYYY HH:mm:ss")
			: "";
		viewData.billing_status = httpData?.billing_status;
		viewData.pharmacy_status = httpData.pharmacy_status;
		viewData.patient_medical_package_items = httpData?.patient_medical_package_items;
    viewData.non_formulary_item_id =httpData?.non_formulary_item_id!?.id;
    viewData.non_formulary_item_status =httpData?.non_formulary_item_status!;
    viewData.batch_list = httpData?.batch_infos;
    viewData.station_detail = httpData?.station_detail;

		return viewData;
	}
}
