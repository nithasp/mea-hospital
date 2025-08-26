import { formatLocalDateTime } from "@shared/functions/date.functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { ICorpPharmacyItem } from "../interfaces/http/ICorpPharmacyItem";
import {
	IAlertReason,
	IMedicationDueForm,
	IMedicationPrescriptionTemplate,
} from "../interfaces/http/IPatientOrderMedication";
import { IEnumData } from "../interfaces/http/IEnumData";
import { IPatientOrderOutlet, IPatientOrderStationOutlet } from "../interfaces/http/IPatientOrderOutlet";
import { IPharmacyOrderMedication } from "../interfaces/http/IPharmacyOrderMedication";
import { IPatientOrderCheckHistory } from "../interfaces/http/IPatientOrderCheckHistory";

export class PharmacyOrderMedicationViewModel extends ConcurrencyRequestV2 {
	order_item_id: number;
	medication_item_type: IEnumData;
  medication_item_quantity: number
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
  pharmacy_status: IEnumData;
  return_reason: string;
  return_quantity: number;
  old_outlet: IPatientOrderOutlet;
  start_date_time: string;
  end_date_time: string;
  is_off: string;
  off_date_time: string;
  off_by: string;
  on_behalf: string;
  can_revert_or_cancel: boolean;
	alert_responses?: IPatientOrderCheckHistory[] | null = [];
  ipd_reimbursement_price?: number;
  opd_reimbursement_price?: number;
  total_quantity?: number;
  ipd_price?: number;
  opd_price?: number;
  self_pay?: boolean;
  cancel_reason?: string ;
  off_by_name: any;
  station_detail: IPatientOrderStationOutlet;


	static mapFromHttpModel(httpData: IPharmacyOrderMedication, alert_responses: IPatientOrderCheckHistory[] = []): PharmacyOrderMedicationViewModel {
		const viewData = new PharmacyOrderMedicationViewModel();

		viewData.order_item_id = httpData.order_item_id;
		viewData.medication_item_type = httpData.medication_item_type;
		viewData.drug_item_id = httpData.drug_item_id;
		viewData.prescription_item = httpData.prescription_item;
		viewData.prescription_item.forEach(row => {
			if(!row?.conditions?.length) row.conditions = httpData.drug_item_id.prescription_templates.opd_prescription.prescription_conditions;
		});
		viewData.item_id = httpData.item_id;
		viewData.outlet_id = httpData?.outlet_id;
		viewData.price = httpData.price;
		viewData.order_alert = httpData.order_alert;
		viewData.order_item_status = httpData.order_item_status;
		viewData.is_active = httpData.is_active;
		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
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
    viewData.pharmacy_status = httpData.pharmacy_status;
    viewData.medication_item_quantity = httpData.medication_item_quantity;
    viewData.return_reason = httpData.return_reason;
    viewData.return_quantity = httpData.return_quantity;
    viewData.old_outlet = httpData.old_outlet ?? {};
    viewData.start_date_time = httpData.start_date_time;
    viewData.end_date_time = httpData.end_date_time;
    viewData.is_off = httpData.is_off;
    viewData.off_date_time = httpData.off_date_time;
    viewData.off_by = httpData.off_by;
		viewData.off_by_name = httpData?.off_by_name;
    viewData.on_behalf = httpData.on_behalf;
    viewData.can_revert_or_cancel = httpData.can_revert_or_cancel;
		viewData.alert_responses = alert_responses ?? [];
    viewData.self_pay = httpData?.self_pay ? true : false;
    viewData.ipd_price = httpData?.item_ipd_price;
    viewData.opd_price = httpData?.item_opd_price;
    viewData.ipd_reimbursement_price = httpData?.ipd_reimbursement_price;
    viewData.opd_reimbursement_price = httpData?.opd_reimbursement_price;
    viewData.total_quantity = httpData.prescription_item.reduce((total, item) => {
      return total + (+item.medication_item_quantity);
    }, 0);
    viewData.cancel_reason=httpData?.cancel_reason;
    viewData.station_detail = httpData?.station_detail;

		return viewData;
	}
}
