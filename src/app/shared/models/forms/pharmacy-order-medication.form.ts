import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { IAlertReason, IMedicationDueForm, IPatientOrderMedication } from "../interfaces/http/IPatientOrderMedication";
import { PatientOrderMedicationViewModel } from "../view/patient-order-medication.view";

import {
	IMedicationPrescriptionFormTemplate,
	MedicationPrescriptionForm,
	MedicationPrescriptionFormModel
} from "./patient-order-medication-prescription.form";
import { PharmacyOrderMedicationViewModel } from "../view/pharmacy-order-medication.view";
import { IPharmacyOrderMedication } from "../interfaces/http/IPharmacyOrderMedication";
import { IPatientOrderMedicationForm, PatientOrderMedicationForm } from "./patient-order-medication.form";
import { IPatientOrderCheckHistory } from "../interfaces/http/IPatientOrderCheckHistory";

interface IPharmacyOrderMedicationForm extends IPatientOrderMedicationForm {
  pharmacy_item_status: FormControl<string | null> | string | null;
  created_at: FormControl<string | null> | string | null;
  created_by: FormControl<string | null> | string | null;
  updated_at:  FormControl<string | null> | string | null;
  updated_by:  FormControl<string | null> | string | null;
  return_reason: FormControl<string | null> | string | null;
  return_quantity: FormControl<number | null> | number | null;
  old_outlet: FormControl<string | null> | string | null;
  start_date_time: FormControl<string | null> | string | null;
  end_date_time: FormControl<string | null> | string | null;
  is_off: FormControl<string | null> | string | null;
  off_date_time: FormControl<string | null> | string | null;
  off_by: FormControl<string | null> | string | null;
  on_behalf: FormControl<string | null> | string | null;
  outlet_name: FormControl<string | null> | string | null;
  can_revert_or_cancel:  FormControl<boolean | null> | boolean | null;
  alert_responses?: FormControl<IPatientOrderCheckHistory[] | null> | IPatientOrderCheckHistory[] | null;

}

export class PharmacyOrderMedicationForm extends PatientOrderMedicationForm implements IPharmacyOrderMedicationForm {
  pharmacy_item_status =  new FormControl<string | null>(null);
  created_at =  new FormControl<string | null>(null);
  updated_at =  new FormControl<string | null>(null);
  updated_by =  new FormControl<string | null>(null);
  return_reason =  new FormControl<string | null>(null);
  return_quantity  = new FormControl<number | null>(null);
  old_outlet =  new FormControl<string | null>(null);
  start_date_time =  new FormControl<string | null>(null);
  end_date_time =  new FormControl<string | null>(null);
  is_off =  new FormControl<string | null>(null);
  off_date_time =  new FormControl<string | null>(null);
  off_by =  new FormControl<string | null>(null);
  on_behalf =  new FormControl<string | null>(null);
  outlet_name =  new FormControl<string | null>(null);
  can_revert_or_cancel =  new FormControl<boolean | null>(null);
  alert_responses =  new FormControl<IPatientOrderCheckHistory[] | null>(null);

}

export class PharmacyOrderMedicationFormModel {
	order_id: number;
	order_item_id: number;
	medication_item_type: number;
	medication_item_type_name: string;
	drug_item_id: number;
	item_id: number;
	medication_item_id: string;
	medication_item_name: string;
  medication_item_quantity?: number;
	medication_item_indication: string;
	medication_item_special_note: string;
	medication_item_price: number;
	prescription_item: MedicationPrescriptionFormModel[];
	outlet_id: number;
	price: number;
	order_alert: number;
	order_item_status: string;
	created_date: string;
	due_medication_request: IMedicationDueFormInterface;
	order_reason: IAlertReason[];
	psychotropic_consent: string;
	narcotic_consent: string;
	drug_consent: string;
	notify_ordering_person: string;
	had_dosage_description: string;
	pharmacokinetics: string;
	formulary_system: number;
	formulary_system_name: string;
  pharmacy_item_status: string;
  outlet_name: string;
  created_at: string;
  created_by: string;
  updated_at: string
  updated_by: string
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
	alert_responses?: IPatientOrderCheckHistory[] | null = [];
  ipd_reimbursement_price?: number;
  opd_reimbursement_price?: number;
  self_pay?: boolean;
  item_ipd_price?: number;
  item_opd_price?: number;
  total_quantity?: number;
  cancel_reason? :string;

	static  mapFromViewModel(viewData: PharmacyOrderMedicationViewModel): PharmacyOrderMedicationFormModel {
		const formData = new PharmacyOrderMedicationFormModel();
		formData.order_id = viewData.order_id;
		formData.order_item_id = viewData.order_item_id;
		formData.item_id = viewData.item_id;
		formData.medication_item_type = viewData.medication_item_type?.id;
		formData.medication_item_type_name = viewData.medication_item_type?.name;
		formData.drug_item_id = viewData.drug_item_id.id;
		formData.medication_item_id = viewData.drug_item_id.item_id;
		formData.medication_item_name = viewData.drug_item_id.item_name;
		formData.medication_item_indication = viewData.drug_item_id.indication;
		formData.medication_item_special_note = viewData.drug_item_id.special_note;
    formData.medication_item_quantity = viewData.medication_item_quantity
		formData.prescription_item = viewData.prescription_item.map(row =>
			MedicationPrescriptionFormModel.mapFromViewModel(row)
		);
		formData.outlet_id = viewData.station_detail.id;
    formData.outlet_name = viewData.station_detail.mso_facility_resource?.id;
		formData.medication_item_price = viewData.drug_item_id?.pricing?.opd_price ?? 0;

		formData.price = viewData.price;
		formData.order_alert = viewData.order_alert;
		formData.order_item_status = viewData.order_item_status;
		formData.created_date = viewData.created_at ?? "";
		formData.due_medication_request = MedicationDueFormModel.mapFromViewModel(viewData.due_medication_request);
		formData.order_reason = viewData?.order_reason
			? viewData.order_reason.map((row: IAlertReason) => AlertReasonFormModel.mapFromViewModel(row))
			: [];

		formData.due_medication_request = MedicationDueFormModel.mapFromViewModel(viewData.due_medication_request);
		formData.psychotropic_consent = viewData.psychotropic_consent;
		formData.narcotic_consent = viewData.narcotic_consent;
		formData.drug_consent = viewData.drug_consent;
		formData.notify_ordering_person = viewData.drug_item_id.notify_ordering_person;
		formData.had_dosage_description = viewData.drug_item_id.had_dosage_description;
		formData.pharmacokinetics = viewData.drug_item_id.pharmacokinetics;
		formData.formulary_system = viewData.drug_item_id?.formulary_system_obj?.id;
		formData.formulary_system_name = viewData.drug_item_id?.formulary_system_obj?.name;
    formData.pharmacy_item_status = viewData.pharmacy_status?.name ?? '';
    formData.created_at = viewData.created_at ?? '';
    formData.created_by = viewData.created_by_name ?? '';
    formData.updated_at = viewData.updated_at ?? '';
    formData.updated_by = viewData.updated_by_name ?? '';
    formData.return_reason = viewData.return_reason;
    formData.return_quantity = viewData.return_quantity;
    formData.old_outlet = viewData.old_outlet.outlet_id;
    formData.start_date_time = viewData.start_date_time;
    formData.end_date_time = viewData.end_date_time;
    formData.is_off = viewData.is_off;
    formData.off_date_time = viewData.off_date_time;
    formData.off_by = viewData.off_by;
    formData.on_behalf = viewData.on_behalf;
    formData.can_revert_or_cancel =  viewData.can_revert_or_cancel;
		formData.alert_responses = viewData.alert_responses;
    formData.total_quantity = viewData.total_quantity;
    formData.item_ipd_price = viewData.ipd_price;
    formData.item_opd_price = viewData.opd_price;
    formData.self_pay = viewData.self_pay ? true : false;
    formData.ipd_reimbursement_price = viewData.ipd_reimbursement_price;
    formData.opd_reimbursement_price = viewData.opd_reimbursement_price;
    formData.cancel_reason=viewData.cancel_reason
		return formData;
	}
}

export interface IPatientOrderMedicationFormInterface {
	order_id: number;
	order_item_id: number;
	medication_item_type: number;
	medication_item_type_name: string;
	drug_item_id: number;
	medication_item_id: string;
	medication_item_name: string;
	medication_item_indication: string;
	medication_item_special_note: string;
	prescription_item: IMedicationPrescriptionFormTemplate[];
	outlet_id: number;
	medication_item_price: number;
	price: number;
	order_alert: number;
	order_item_status: string;
	item_id: number;
	created_date: string;
	order_reason: IAlertReason[];
	due_medication_request: IMedicationDueFormInterface;
	psychotropic_consent: string;
	narcotic_consent: string;
	drug_consent: string;
	notify_ordering_person: string;
	had_dosage_description: string;
	pharmacokinetics: string;
	formulary_system: number;
	formulary_system_name: string;
  pharmacy_item_status: string;
  outlet_name: string;
  created_at: string;
  created_by: string;
  updated_at: string
  updated_by: string
  return_reason: string;
  return_quantity: number;
  old_outlet: string;
  start_date_time: string;
  end_date_time: string;
  is_off: string;
  off_date_time: string;
  off_by: string;
  on_behalf: string;
	alert_responses?: IPatientOrderCheckHistory[] | null;
  ipd_reimbursement_price?: number ;
  total_quantity?: number;
  self_pay?: boolean;
  item_ipd_price?: number ;
  item_opd_price?: number;
  opd_reimbursement_price?: number;
}

interface IPharmacyOrderMedicationOrderForm {
	items: FormArray<FormGroup<PharmacyOrderMedicationForm>> | PharmacyOrderMedicationFormModel[] | null;
}

export class PharmacyOrderMedicationOrderForm implements IPharmacyOrderMedicationOrderForm {
	items = new FormArray<FormGroup<PharmacyOrderMedicationForm>>([]);
}

export class PatientOrderMedicationOrderFormModel implements IPharmacyOrderMedicationOrderForm {
	items: PharmacyOrderMedicationFormModel[];

	static mapFromViewModel(viewData: { items: IPharmacyOrderMedication[] }): PatientOrderMedicationOrderFormModel {
		const formData = new PatientOrderMedicationOrderFormModel();

		formData.items = viewData.items.map(row => PharmacyOrderMedicationFormModel.mapFromViewModel(row));

		return formData;
	}
}

export interface IMedicationDueFormInterface {
	item_id: number;
	indication_reason: string;
	medical_dispensing_detail: number;
	due_support_reason_request: number[];
	support_reason: string;
	due_consent: string;
}

interface IMedicationDueFormGroup {
	item_id: FormControl<number | null> | number | null;
	indication_reason: FormControl<string | null> | string | null;
	medical_dispensing_detail: FormControl<number | null> | number | null;
	due_support_reason_request: FormControl<number[] | null> | number[] | null;
	support_reason: FormControl<string | null> | string | null;
	due_consent: FormControl<string | null> | string | null;
}

export class MedicationDueForm implements IMedicationDueFormGroup {
	item_id = new FormControl<number | null>(null);
	indication_reason = new FormControl<string | null>(null);
	medical_dispensing_detail = new FormControl<number | null>(null);
	due_support_reason_request = new FormControl<number[] | null>(null);
	support_reason = new FormControl<string | null>(null);
	due_consent = new FormControl<string | null>(null);
}

export class MedicationDueFormModel implements IMedicationDueFormGroup {
	item_id: number;
	indication_reason: string;
	medical_dispensing_detail: number;
	due_support_reason_request: number[];
	support_reason: string;
	due_consent: string;

	static mapFromViewModel(viewData: IMedicationDueForm): MedicationDueFormModel {
		const formData = new MedicationDueFormModel();

		formData.item_id = viewData?.item_id;
		formData.indication_reason = viewData?.indication_reason;
		formData.medical_dispensing_detail = viewData?.medical_dispensing_detail?.id;
		formData.due_support_reason_request = viewData?.due_support_reasons
			? viewData.due_support_reasons.map(row => row.support_id.id)
			: [];
		formData.support_reason = viewData?.support_reason;

		if (!formData?.support_reason && viewData?.due_support_reasons) {
			const otherOption = viewData.due_support_reasons.find(
				row => row.support_id.name == "Other" || row.support_id.name == "Others"
			);

			if (otherOption && otherOption?.support_reason) {
				formData.support_reason = otherOption.support_reason;
			}
		}

		formData.due_consent = viewData?.due_consent;

		return formData;
	}
}

interface IAlertReasonFormGroup {
	alert_type: FormControl<string | null> | string | null;
	order_reason: FormControl<string | null> | string | null;
}

export class AlertReasonForm implements IAlertReasonFormGroup {
	alert_type = new FormControl<string | null>(null);
	order_reason = new FormControl<string | null>(null);
}

export class AlertReasonFormModel implements IAlertReasonFormGroup {
	alert_type: string;
	order_reason: string;

	static mapFromViewModel(viewData: IAlertReason): AlertReasonFormModel {
		const formData = new AlertReasonFormModel();

		formData.alert_type = viewData?.alert_type;
		formData.order_reason = viewData?.order_reason;

		return formData;
	}
}
