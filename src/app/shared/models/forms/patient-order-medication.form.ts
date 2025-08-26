import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { IAlertReason, IMedicationDueForm, IPatientOrderMedication } from "../interfaces/http/IPatientOrderMedication";
import { PatientOrderMedicationViewModel } from "../view/patient-order-medication.view";

import {
	IMedicationPrescriptionFormTemplate,
	MedicationPrescriptionForm,
	MedicationPrescriptionFormModel
} from "./patient-order-medication-prescription.form";
import { getCurrentLocalDateTime, getCurrentLocalTime } from "@shared/functions";
import { IEnumData } from "../interfaces/http/IEnumData";
import { ICorpPharmacyItem } from "../interfaces/http/ICorpPharmacyItem";
import { InventoryMasterBatchNoViewModel } from "../view/inventory-master-batch-no.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

export interface IPatientOrderMedicationForm {
	order_id: FormControl<number | null> | number | null;
	order_item_id: FormControl<number | null> | number | null;
	item_id: FormControl<number | null> | number | null;
	medication_item_type: FormControl<number | null> | number | null;
	medication_item_type_name: FormControl<string | null> | string | null;
	drug_item_id: FormControl<number | null> | number | null;
	medication_item_id: FormControl<string | null> | string | null;
	medication_item_name: FormControl<string | null> | string | null;
	medication_item_indication: FormControl<string | null> | string | null;
	medication_item_special_note: FormControl<string | null> | string | null;
	medication_item_price: FormControl<number | null> | number | null;
	notify_ordering_person: FormControl<string | null> | string | null;
	had_dosage_description: FormControl<string | null> | string | null;
	pharmacokinetics: FormControl<string | null> | string | null;
	outlet_id: FormControl<number | null> | number | null;
	outlet_Uuid: FormControl<string | null> | string | null;
	price: FormControl<number | null> | number | null;
	order_alert: FormControl<number | null> | number | null;
	order_item_status: FormControl<string | null> | string | null;
	created_date: FormControl<string | null> | string | null;
	prescription_item: FormArray<FormGroup<MedicationPrescriptionForm>> | MedicationPrescriptionFormModel[] | null;
	due_medication_request: FormGroup<MedicationDueForm> | MedicationDueFormModel | null;
	order_reason: FormArray<FormGroup<AlertReasonForm>> | AlertReasonFormModel[] | null;
	psychotropic_consent: FormControl<string | null> | string | null;
	narcotic_consent: FormControl<string | null> | string | null;
	drug_consent: FormControl<string | null> | string | null;
	formulary_system: FormControl<number | null> | number | null;
	formulary_system_name: FormControl<string | null> | string | null;
	created_by: FormControl<string | null> | string | null;
	ipd_order_type: FormControl<any | null> | string | null;
	ipd_start_date: FormControl<string | null> | string | null;
	ipd_start_time: FormControl<string | null> | string | null;
	ipd_end_date: FormControl<string | null> | string | null;
	ipd_note: FormControl<string | null> | string | null;
	ipd_doctor_uuid: FormControl<string | null> | string | null;
	ipd_is_on_behalf: FormControl<boolean | null> | boolean | null;
	on_behalf_data?: FormControl<any | null> | string | null;
	is_reload?: FormControl<boolean | null> | boolean | null;
	total_quantity?: FormControl<number | null> | number | null;
	item_opd_price?: FormControl<number | null> | number | null;
	item_ipd_price?: FormControl<number | null> | number | null;
	opd_reimbursement_price?: FormControl<number | null> | number | null;
	ipd_reimbursement_price?: FormControl<number | null> | number | null;
	self_pay?: FormControl<boolean | null> | boolean | null;
	billing_status?: FormControl<string | null> | string | null;
	self_pay_price?: FormControl<number | null> | number | null;
	meta_data: FormControl<PatientOrderMedicationViewModel | null> | PatientOrderMedicationViewModel | null;
	order_qty?: FormControl<number | null> | number | null;
	medical_package_item_id?: FormControl<number | null> | number | null;
  unit?: FormControl<number | null> | number | null;
  non_formulary_item_id ?:FormControl<number | null> | number | null;
  non_formulary_item_status ?: FormControl<string | null> | string | null;
  selected_drug_item:
		| FormControl<ICorpPharmacyItem | null>
		| ICorpPharmacyItem
		| null;
  batch: FormControl<string[] | null> | string[] | null;
  batchLoading?: FormControl<boolean | null> | boolean | null;
  is_own_stock : FormControl<boolean | null> | boolean | null;
  batch_options: FormControl<AutoCompleteOption<InventoryMasterBatchNoViewModel>[] | null> | InventoryMasterBatchNoViewModel[] | null;
}

export class PatientOrderMedicationForm implements IPatientOrderMedicationForm {
	id = new FormControl<number | null>(null);
	order_id = new FormControl<number | null>(null);

	is_active = new FormControl<number | null>(1);
	order_item_id = new FormControl<number | null>(null);
	medication_item_type = new FormControl<number | null>(null);
	item_id = new FormControl<number | null>(null);
	medication_item_type_name = new FormControl<string | null>(null);
	drug_item_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	medication_item_id = new FormControl<string | null>(null);
	medication_item_name = new FormControl<string | null>(null);
	medication_item_indication = new FormControl<string | null>(null);
	medication_item_special_note = new FormControl<string | null>(null);
	medication_item_quantity = new FormControl<number | null>(null);
	medication_item_price = new FormControl<number | null>(null);
	outlet_id = new FormControl<number | null>(null);
	outlet_Uuid = new FormControl<string | null>(null);
	price = new FormControl<number | null>(null);
	order_alert = new FormControl<number | null>(null);
	notify_ordering_person = new FormControl<string | null>(null);
	had_dosage_description = new FormControl<string | null>(null);
	pharmacokinetics = new FormControl<string | null>(null);
	order_item_status = new FormControl<string | null>(null);
	created_date = new FormControl<string | null>(null);
	prescription_item = new FormArray<FormGroup<MedicationPrescriptionForm>>([]);
	due_medication_request = new FormGroup<MedicationDueForm>(new MedicationDueForm());
	order_reason = new FormArray<FormGroup<AlertReasonForm>>([]);
	psychotropic_consent = new FormControl<string | null>("A");
	narcotic_consent = new FormControl<string | null>("A");
	drug_consent = new FormControl<string | null>("A");
	formulary_system = new FormControl<number | null>(null);
	formulary_system_name = new FormControl<string | null>(null);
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
	total_quantity = new FormControl<number | null>(null);
	item_opd_price = new FormControl<number | null>(null);
	item_ipd_price = new FormControl<number | null>(null);
	opd_reimbursement_price = new FormControl<number | null>(null);
	ipd_reimbursement_price = new FormControl<number | null>(null);
	self_pay = new FormControl<boolean | null>(null);
	billing_status = new FormControl<string | null>(null);
	cancel_reason = new FormControl<string | null>(null);
	self_pay_price = new FormControl<number | null>(null);
	meta_data = new FormControl<PatientOrderMedicationViewModel | null>(null);
	order_qty = new FormControl<number | null>(null);
	medical_package_item_id = new FormControl<number | null>(null);
  unit = new FormControl<number | null>(null);
  non_formulary_item_id =  new FormControl<number | null>(null);
  non_formulary_item_status = new FormControl<string | null>(null);
  selected_drug_item = new FormControl<ICorpPharmacyItem | null>(null);
  batch = new FormControl<string[] | null>(null);
  batchLoading = new FormControl<boolean | null>(false);
  is_own_stock = new FormControl<boolean | null>(null);
  batch_options = new FormControl<AutoCompleteOption<InventoryMasterBatchNoViewModel>[] | null>([]);
}

export class PatientOrderMedicationFormModel {
	order_id: number;
	order_item_id: number;
	medication_item_type: number;
	medication_item_type_name: string;
	drug_item_id: number;
	item_id: number;
	medication_item_id: string;
	medication_item_name: string;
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
	created_by: string;
	ipd_order_type: any;
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string | null;
	ipd_is_on_behalf: boolean | null;
	on_behalf_data?: any;
	total_quantity?: number;
	item_opd_price?: number;
	item_ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	self_pay?: boolean;
	billing_status?: string;
	cancel_reason?: string;
	meta_data: PatientOrderMedicationViewModel;
	order_qty?: number;
  medical_package_item_id?: number | null;
  unit?: number;
  non_formulary_item_status :string |null;
  non_formulary_item_id :number | null;
  batch: string[];
  selected_drug_item?: ICorpPharmacyItem;

	static mapFromViewModel(viewData: PatientOrderMedicationViewModel): PatientOrderMedicationFormModel {
		const formData = new PatientOrderMedicationFormModel();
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
		formData.outlet_id = viewData?.station_detail?.id;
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
		formData.created_by = viewData.created_by_name!;
		formData.ipd_order_type = viewData.ipd_order_type;
		formData.ipd_start_date = viewData.ipd_start_date ?? getCurrentLocalDateTime();
		formData.ipd_start_time = viewData.ipd_start_time ?? getCurrentLocalTime("HH:mm");
		formData.ipd_end_date = viewData.ipd_end_date;
		formData.ipd_note = viewData.ipd_note;
		if (viewData?.note) formData.ipd_note = viewData.note;
		formData.ipd_doctor_uuid = viewData.ipd_doctor_uuid;
		formData.ipd_is_on_behalf = viewData.ipd_is_on_behalf;
		formData.on_behalf_data = viewData.on_behalf;
		formData.total_quantity = viewData.total_quantity;
		formData.item_opd_price = viewData.opd_price;
		formData.item_ipd_price = viewData.ipd_price;
		formData.self_pay = viewData.self_pay;
		formData.ipd_reimbursement_price = viewData.ipd_reimbursement_price;
		formData.opd_reimbursement_price = viewData.opd_reimbursement_price;
		formData.billing_status = viewData?.billing_status!?.name;
		formData.cancel_reason = viewData?.cancel_reason;
		formData.meta_data = viewData;
		formData.order_qty = (viewData as any).remaining_quantity;
		formData.prescription_item = (viewData.prescription_item ?? []).map(row =>
			MedicationPrescriptionFormModel.mapFromViewModel(row, formData.order_qty)
		);
    formData.medical_package_item_id = viewData.patient_medical_package_items?.id;
    formData.non_formulary_item_id =viewData.non_formulary_item_id;
    formData.non_formulary_item_status =viewData.non_formulary_item_status;
    formData.batch = viewData.batch_list.map(item => item.batch_no);
    formData.selected_drug_item = viewData.drug_item_id;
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
	created_by: string;
	ipd_order_type: { id?: number; value?: string };
	ipd_start_date: string;
	ipd_start_time: string;
	ipd_end_date: string;
	ipd_note: string;
	ipd_doctor_uuid: string | null;
	ipd_is_on_behalf: boolean | null;
	is_reload?: boolean | null;
	total_quantity?: number;
	item_opd_price?: number;
	item_ipd_price?: number;
	opd_reimbursement_price?: number;
	ipd_reimbursement_price?: number;
	self_pay?: boolean;
	cancel_reason?: string;
	meta_data: PatientOrderMedicationViewModel;
	order_qty?: number;
	medication_item_quantity?: number;
  medical_package_item_id?: number | null;
  non_formulary_item_status :string |null;
  non_formulary_item_id :number | null;
  batch: string[];

}

interface IPatientOrderMedicationOrderForm {
	items: FormArray<FormGroup<PatientOrderMedicationForm>> | PatientOrderMedicationFormModel[] | null;
}

export class PatientOrderMedicationOrderForm implements IPatientOrderMedicationOrderForm {
	items = new FormArray<FormGroup<PatientOrderMedicationForm>>([]);
}

export class PatientOrderMedicationOrderFormModel implements IPatientOrderMedicationOrderForm {
	items: PatientOrderMedicationFormModel[];

	static mapFromViewModel(viewData: { items: any[] }): PatientOrderMedicationOrderFormModel {
		const formData = new PatientOrderMedicationOrderFormModel();

		formData.items = viewData.items.map(row => PatientOrderMedicationFormModel.mapFromViewModel(row));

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
