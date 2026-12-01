import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PrescriptionConditionFormModel } from "../forms/corp-pharmacy-item.form";
import { IPatientOrderMedicationFormInterface, PatientOrderMedicationFormModel } from "../forms/patient-order-medication.form";
import { IAlertReason } from "../interfaces/http/IPatientOrderMedication";
import {  concatLocalDateTime, formatDate, formatDateTime, formatLocalDate, formatTime, getCurrentNursingStation } from "@shared/functions";
import { TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";

interface IMedicationDuePayloadInterface {
	indication_reason: string;
	medical_dispensing_detail: number;
	due_support_reason_request: Array<{ support_id: number }>;
	support_reason: string;
	due_consent: string;
	item_id: number;
}

export class IpdOrderSheetMedicationPayload {
	doctor_uuid: string | null;
	is_on_behalf: boolean | null;
	type: OrderTypeEnum | any;
	start_date_time: string|null;
	off_date_time: string | null;
	end_date_time?: string | null ;
	ipd_end_date: string | null;
	is_active: 1 | 0;
  note: string | null;
	order_item_id: number;
	drug_item_id: number;
	prescription_item: IMedicationPayloadTemplate[];
	medication_item_type: number;
	price: number;
	outlet_id: number;
	order_no: number;
	drug_consent: string;
	psychotropic_consent: string;
	narcotic_consent: string;
	due_medication_request: IMedicationDuePayloadInterface;
	order_reason: IAlertReason[];
  batch_list: string[];
  station_uuid: string;
  order_quantity: number;

	static mapFromFormModel(formData: IPatientOrderMedicationFormInterface): IpdOrderSheetMedicationPayload {
		const payload = new IpdOrderSheetMedicationPayload();
		if (formData.order_item_id) payload.order_item_id = formData.order_item_id;
		payload.doctor_uuid = formData.ipd_doctor_uuid;
		payload.is_on_behalf = formData.ipd_is_on_behalf ?? false;
		payload.type = formData.ipd_order_type?.id;
    const formattedDateTime =
    formData.ipd_start_date  && formData.ipd_start_time 
      ? concatLocalDateTime(formData.ipd_start_date , formData.ipd_start_time )
      : "";
    const startDateTime=formatDate(formattedDateTime,TIME_PAYLOAD_FORMAT)
    payload.start_date_time = `${formatDate(formattedDateTime as string, "DD-MM-YYYY")} ${startDateTime}:00`;
		payload.ipd_end_date = formData.ipd_end_date
			? `${formatDate(formData.ipd_end_date, "DD-MM-YYYY")} 00:00:00`
			: null;
		payload.end_date_time = formData.ipd_end_date
		? `${formatDate(formData.ipd_end_date, "DD-MM-YYYY")} 00:00:00`
		: null;
		if(formData.ipd_order_type?.value === OrderTypeEnum.HOME_MED) payload.start_date_time = null;
		if (formData.ipd_end_date !== null) {
			try {
				if ((formData.ipd_end_date as string).includes('Invalid')) payload.ipd_end_date = null;
			} catch (error) {
				console.log(error);
			}
		}
		if (payload?.end_date_time !== null) {
			try {
				if ((payload?.end_date_time as string).includes('Invalid')) payload.end_date_time = null;
			} catch (error) {
				console.log(error);
			}
		}
		payload.is_active = 1;
    payload.note = formData.ipd_note;
		payload.drug_item_id = formData.drug_item_id;
		payload.prescription_item =
			formData?.prescription_item?.map(row => ({
				prescription_code_id: row.prescription_code_id,
				route_action_id: row.route_action_id,
				intake_id: row.intake_id,
				intake_options: row?.intake_options?.map(row => ({ intake_option_id: row })) ?? [],
				frequency_id: row.frequency_id,
				prescription_unit: row.prescription_unit ?? 0,
				prescription_quantity: row.prescription_quantity ?? 0,
				dispense_every: row.dispense_every,
				medication_item_duration: row.medication_item_duration ?? 0,
				medication_item_quantity: row.medication_item_quantity ?? 0,
				medication_item_unit: row.medication_item_unit ?? 0,
				conditions: row.conditions,
				item_id: row.item_id,
				prescription_template: row.prescription_template
			})) ?? [];
		payload.medication_item_type = formData.medication_item_type;
		payload.price = formData.price;
		payload.outlet_id = formData.outlet_id;
		// payload.order_no = formData.order_no;
		payload.drug_consent = formatConsentValue(formData.drug_consent);
		payload.psychotropic_consent = formatConsentValue(formData.psychotropic_consent);
		payload.narcotic_consent = formatConsentValue(formData.narcotic_consent);
		payload.due_medication_request = {
			...formData.due_medication_request,
			due_consent: formatConsentValue(formData.due_medication_request?.due_consent),
			due_support_reason_request:
				formData.due_medication_request?.due_support_reason_request?.map(support_id => ({ support_id })) ?? []
		};
		payload.order_reason = formData.order_reason;
    payload.batch_list = formData?.batch;
    payload.station_uuid = getCurrentNursingStation();
    payload.order_quantity = formData?.prescription_item.reduce(
      (sum, item) => sum + (item.medication_item_quantity || 0),
      0
    );
    

		return payload;
	}
}

const formatConsentValue = (value: string | boolean | null): string => {
	if (value === true || value === "Y") return "Y";
	else if (value === false || value === "N") return "N";
	else return "A";
};

interface IMedicationPayloadTemplate {
	prescription_code_id: number;
	route_action_id: number;
	intake_id: number;
	intake_options: IIntakeListObjectPayload[];
	frequency_id: number;
	prescription_unit: number;
	prescription_quantity: number;
	dispense_every: number;
	medication_item_duration: number;
	medication_item_quantity: number;
	medication_item_unit: number;
	conditions: PrescriptionConditionFormModel[];
	prescription_template: string;
}

export interface IIntakeListObjectPayload {
	intake_option_id: number;
}

export class MedicationCheckMaxAlertPayload {
	drug_item_id: number;
	prescription_item: ICheckMaxAlertQuantity[];

	static mapFromFormModel(formData: PatientOrderMedicationFormModel): MedicationCheckMaxAlertPayload {
		const payload = new MedicationCheckMaxAlertPayload();
		payload.drug_item_id = formData.drug_item_id;
		payload.prescription_item = formData.prescription_item.map(temp => ({
			medication_item_duration: temp.medication_item_duration ?? 0,
			medication_item_quantity: temp.medication_item_quantity ?? 0
		}));

		return payload;
	}
}

export interface ICheckMaxAlertQuantity {
	medication_item_duration: number;
	medication_item_quantity: number;
}
