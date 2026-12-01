import { formatLocalDateTime, parseDate } from "@shared/functions/date.functions";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IMedicationDueFormInterface } from "../forms/patient-order-medication.form";
import { ICorpPharmacyItem } from "../interfaces/http/ICorpPharmacyItem";
import { MedicationItemType, OutletId } from "../interfaces/http/IEmarList";
import { IIPDPharmacyMedProfile } from "../interfaces/http/IIPDPharmacyMedProfile";
import { IOnBehalf } from "../interfaces/http/IOnBehalf";
import {
	IAlertReason,
	IMedicationDueForm,
	IMedicationPrescriptionTemplate
} from "../interfaces/http/IPatientOrderMedication";
import { IEnumV2 } from "../interfaces/base/IEnumV2";

export class IPDPharmacyMedProfileViewModel extends ConcurrencyRequestV2 {
	order_type: IEnumV2;
	start_date_time: string;
	end_date_time: string;
	off_date_time: string;
	off_by: string;
	off_by_name: string | null;
	is_opd_order: boolean;
	note: string;
	parent_order_no: number;
	turn_around_unit_name: string;
	acknowledge_status: number;
	check_in_by: string;
	check_in_status: string;
	check_in_staff_name: string;
	check_in_staff_uuid: string;
	on_behalf?: IOnBehalf;
	first_dose: number;
	next_dose: number;
	is_generate_order: number;
	drug_item: ICorpPharmacyItem;
	prescription: IMedicationPrescriptionTemplate[];
	medication_name: string;
	prescription_template: any;
	prescription_item: IMedicationPrescriptionTemplate[];
	is_off: number;
	order_id: number;
	order_item_id: number;
	medication_item_type: IEnumV2;
	drug_item_id: ICorpPharmacyItem;
	outlet_id: OutletId;
	price: number;
	order_alert: number;
	order_item_status: string;
	item_id: number;
	due_medication_request: IMedicationDueForm;
	order_reason: IAlertReason[];
	psychotropic_consent: string;
	narcotic_consent: string;
	drug_consent: string;
	cancel_reason?: string;
	pharmacy_status: IEnumV2;

	static mapFromHttpModel(httpData: IIPDPharmacyMedProfile): any {
		const viewData = new IPDPharmacyMedProfileViewModel();

		viewData.created_at = formatLocalDateTime(httpData.created_at, "DD-MM-YYYY hh:mm");
		viewData.updated_at = formatLocalDateTime(httpData.updated_at ?? "", "DD-MM-YYYY hh:mm");
		viewData.updated_by_name = httpData?.updated_by_name;
		viewData.created_by_name = httpData.created_by_name;
		viewData.order_type = httpData?.order_type;
		viewData.start_date_time = httpData?.start_date_time;
		viewData.end_date_time = httpData?.end_date_time;
		viewData.off_date_time = httpData?.off_date_time
			? parseDate(httpData?.off_date_time, "DD-MM-YYYY HH:mm:ss", "DD-MM-YYYY HH:mm:ss")
			: "";
		viewData.off_by = httpData?.off_by;
		viewData.off_by_name = httpData?.off_by_name;
		viewData.is_opd_order = httpData?.is_opd_order;
		viewData.note = httpData?.note;
		viewData.parent_order_no = httpData?.parent_order_no;
		viewData.turn_around_unit_name = httpData?.turn_around_unit_name;
		viewData.acknowledge_status = httpData?.acknowledge_status;
		viewData.check_in_by = httpData?.check_in_by;
		viewData.check_in_status = httpData?.check_in_status;
		viewData.check_in_staff_uuid = httpData?.check_in_staff_uuid;
		viewData.check_in_staff_name = httpData?.check_in_staff_name;
		viewData.first_dose = httpData?.first_dose;
		viewData.next_dose = httpData?.next_dose;
		viewData.is_generate_order = httpData?.is_generate_order;
		viewData.medication_name = httpData?.drug_item_id.item_name;
		viewData.prescription_template = httpData?.prescription_item?.map(item => item.prescription_template) || [];
		viewData.order_id = httpData.order_id;
		viewData.order_item_id = httpData.order_item_id;
		viewData.medication_item_type = httpData.medication_item_type;
		viewData.drug_item_id = httpData.drug_item_id;
		viewData.outlet_id = httpData.outlet_id;
		viewData.price = httpData.price;
		viewData.order_alert = httpData.order_alert;
		viewData.order_item_status = httpData.order_item_status;
		viewData.item_id = httpData.item_id;
		viewData.due_medication_request = httpData.due_medication_request;
		viewData.order_reason = httpData.order_reason;
		viewData.psychotropic_consent = httpData.psychotropic_consent;
		viewData.narcotic_consent = httpData.narcotic_consent;
		viewData.drug_consent = httpData.drug_consent;
		viewData.prescription_item = httpData.prescription_item;
		viewData.pharmacy_status = httpData.pharmacy_status;
		viewData.is_off = httpData.is_off;
		viewData.on_behalf = httpData.on_behalf;
		viewData.cancel_reason = httpData.cancel_reason;
		return viewData;
	}
}
