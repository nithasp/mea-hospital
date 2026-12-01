import { getCurrentNursingStation } from "@shared/functions";
import { PrescriptionConditionFormModel } from "../forms/corp-pharmacy-item.form";
import { PatientOrderMedicationFormModel } from "../forms/patient-order-medication.form";
import { IAlertReason } from "../interfaces/http/IPatientOrderMedication";

interface IMedicationDuePayloadInterface {
	indication_reason: string;
	medical_dispensing_detail: number;
	due_support_reason_request: Array<{ support_id: number }>;
	support_reason: string;
	due_consent: string;
  item_id: number;
}

export class PatientOrderMedicationPayload {
	order_item_id: number;
	medication_item_type: number;
	drug_item_id: number;
	prescription_item: IMedicationPayloadTemplate[];
	outlet_id: number;
	price: number;
	order_alert: number;
	order_item_status: string;
	item_id: number;
	due_medication_request: IMedicationDuePayloadInterface;
	order_reason: IAlertReason[];
	psychotropic_consent: string;
	narcotic_consent: string;
	drug_consent: string;
	formulary_system: number;
  medical_package_item_id: number | null;
	order_quantity: number | null;
  non_formulary_item_id :number |null;
  batch_list: string[] | null;
  station_uuid: string;

	static mapFromFormModel(formData: PatientOrderMedicationFormModel): PatientOrderMedicationPayload {
		const payload = new PatientOrderMedicationPayload();
		if (formData.order_item_id) payload.order_item_id = formData.order_item_id;
		payload.medication_item_type = formData.medication_item_type;
		payload.drug_item_id = formData.drug_item_id;
		payload.prescription_item = formData?.prescription_item?.map(row => ({
			prescription_code_id: row.prescription_code_id,
			route_action_id: row.route_action_id,
			intake_id: row.intake_id,
			intake_options: row?.intake_options?.map(row => ({ intake_option_id: row })) ?? [],
			frequency_id: row.frequency_id,
			prescription_unit: row.prescription_unit ?? 0,
			prescription_quantity: row.prescription_quantity ?? 0,
			dispense_every: row.dispense_every,
			medication_item_duration: row.medication_item_duration ?? 0,
			medication_item_quantity: formData.order_qty ?? row.medication_item_quantity ?? 0,
			medication_item_unit: row.medication_item_unit ?? 0,
			conditions: row.conditions,
			item_id: row.item_id,
      prescription_template: row.prescription_template
		})) ?? [];
		payload.outlet_id = formData.outlet_id;
		payload.price = formData.price;
		payload.order_alert = formData.order_alert;
		payload.order_item_status = formData.order_item_status;
		payload.due_medication_request = {
			...formData.due_medication_request,
			due_consent: formatConsentValue(formData.due_medication_request?.due_consent),
			due_support_reason_request:
				formData.due_medication_request?.due_support_reason_request?.map(support_id => ({ support_id })) ?? []
		};
		payload.order_reason = formData.order_reason;
		payload.psychotropic_consent = formatConsentValue(formData.psychotropic_consent);
		payload.narcotic_consent = formatConsentValue(formData.narcotic_consent);
		payload.drug_consent = formatConsentValue(formData.drug_consent);
		payload.formulary_system = formData.formulary_system;
    payload.medical_package_item_id = formData.medical_package_item_id ?? null;
		payload.order_quantity = formData.order_qty ?? formData?.prescription_item.at(0)?.medication_item_quantity ?? null;
    payload.non_formulary_item_id =formData.non_formulary_item_id;
    payload.batch_list = formData.batch ?? [];
    payload.station_uuid = getCurrentNursingStation();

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
