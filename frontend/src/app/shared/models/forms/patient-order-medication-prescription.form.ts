import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import {
	IMedicationPrescriptionCondition,
	IMedicationPrescriptionTemplate
} from "../interfaces/http/IPatientOrderMedication";
import { PrescriptionConditionForm, PrescriptionConditionFormModel } from "./corp-pharmacy-item.form";

export interface IMedicationPrescriptionFormTemplate {
	selected_prescription: number | string;
	prescription_code_id: number;
	prescription_code_name: string;
	prescription_template: string;
	route_action_id: number;
	intake_id: number;
	intake_id_name: string;
	intake_options: number[];
	intake_options_name: string[];
	frequency_id: number;
	frequency_name: string;
	frequency_quantity: number;
	prescription_unit: number;
	item_id: number;
	route_action_name: string;
	prescription_unit_name: string;
	prescription_quantity: number;
	dispense_every: number;
	medication_item_duration: number;
	medication_item_quantity: number;
	medication_item_unit: number;
	conditions: IMedicationPrescriptionCondition[];
}

interface IMedicationPrescriptionForm {
	selected_prescription: FormControl<number | string | null> | number | string | null;
	prescription_code_id: FormControl<number | null> | number | null;
	prescription_code_name: FormControl<string | null> | string | null;
	prescription_template: FormControl<string | null> | string | null;
	intake_id_name: FormControl<string | null> | string | null;
	route_action_name: FormControl<string | null> | string | null;
	route_action_id: FormControl<number | null> | number | null;
	intake_id: FormControl<number | null> | number | null;
	intake_options: FormControl<number[] | null> | number[] | null;
	intake_options_name: FormControl<string[] | null> | string[] | null;
	frequency_id: FormControl<number | null> | number | null;
	frequency_name: FormControl<string | null> | string | null;
	frequency_quantity: FormControl<number | null> | number | null;
	prescription_unit: FormControl<number | null> | number | null;
	prescription_unit_name: FormControl<string | null> | string | null;
	prescription_quantity: FormControl<number | null> | number | null;
	dispense_every: FormControl<number | null> | number | null;
	medication_item_duration: FormControl<number | null> | number | null;
	medication_item_quantity: FormControl<number | null> | number | null;
	medication_item_unit: FormControl<number | null> | number | null;
	item_id: FormControl<number | null> | number | null;
	conditions: FormArray<FormGroup<PrescriptionConditionForm>> | PrescriptionConditionFormModel[] | null;
}

export class MedicationPrescriptionForm implements IMedicationPrescriptionForm {
	selected_prescription = new FormControl<number | string | null>(null, {
		validators: [Validators.required]
	});
	prescription_code_id = new FormControl<number | null>(null);
	prescription_code_name = new FormControl<string | null>(null);
	prescription_template = new FormControl<string | null>(null);
	route_action_id = new FormControl<number | null>(null);
	route_action_name = new FormControl<string | null>(null);
	intake_id = new FormControl<number | null>(null);
	intake_id_name = new FormControl<string | null>(null);
	intake_options = new FormControl<number[] | null>([]);
	intake_options_name = new FormControl<string[] | null>(null);
	frequency_id = new FormControl<number | null>(null);
	frequency_name = new FormControl<string | null>(null);
	frequency_quantity = new FormControl<number | null>(1);
	prescription_unit = new FormControl<number | null>(null);
	prescription_unit_name = new FormControl<string | null>(null);
	prescription_quantity = new FormControl<number | null>(null);
	dispense_every = new FormControl<number | null>(null);
	medication_item_duration = new FormControl<number | null>(null);
	medication_item_quantity = new FormControl<number | null>(null, {
		validators: [Validators.required, Validators.min(0)]
	});
	medication_item_unit = new FormControl<number | null>(null);
	item_id = new FormControl<number | null>(null);
	conditions = new FormArray<FormGroup<PrescriptionConditionForm>>([]);
}

export class MedicationPrescriptionFormModel implements IMedicationPrescriptionForm {
	selected_prescription: number | string;
	prescription_code_id: number;
	prescription_code_name: string;
	prescription_template: string;
	route_action_id: number;
	intake_id: number;
	intake_id_name: string;
	intake_options: number[];
	intake_options_name: string[];
	frequency_id: number;
	frequency_name: string;
	frequency_quantity: number;
	prescription_unit: number;
	route_action_name: string;
	prescription_unit_name: string;
	item_id: number;
	prescription_quantity: number;
	dispense_every: number;
	medication_item_duration: number;
	medication_item_quantity: number;
	medication_item_unit: number;
	conditions: PrescriptionConditionFormModel[];

	static mapFromViewModel(
		viewData: IMedicationPrescriptionTemplate,
		medicationItemQty: number | null = null
	): MedicationPrescriptionFormModel {
		const formData = new MedicationPrescriptionFormModel();
		formData.selected_prescription = viewData.prescription_code_id?.id ?? viewData.prescription_template ?? viewData;
		formData.prescription_code_id = viewData.prescription_code_id?.id;
		formData.prescription_template = viewData?.prescription_template;
		formData.prescription_code_name = viewData.prescription_code_id?.prescription_code;
		formData.route_action_id = viewData.route_action_id?.id;
		formData.intake_id = viewData.intake_id?.id;
		formData.intake_id_name = viewData.intake_id?.intake_name;
		formData.intake_options = viewData?.intake_options
			? viewData.intake_options.map(row => row.intake_option_id.id)
			: [];
		formData.intake_options_name = viewData?.intake_options
			? viewData.intake_options.map(row => row.intake_option_id.option_name)
			: [];
		formData.frequency_id = viewData.frequency_id?.id;
		formData.frequency_name = viewData.frequency_id?.frequency_name;
		formData.frequency_quantity = viewData.frequency_id?.quantity;
		formData.prescription_unit = viewData.prescription_code_id?.dispensing_unit_obj?.id;
		formData.prescription_unit_name = viewData.prescription_code_id?.dispensing_unit_obj?.unit_english;
		formData.prescription_quantity = viewData.prescription_quantity;
		formData.dispense_every = viewData.dispense_every;
		formData.medication_item_duration = viewData.medication_item_duration;
		formData.medication_item_quantity = medicationItemQty ?? viewData.medication_item_quantity;
		formData.medication_item_unit = viewData.medication_item_unit;
		formData.item_id = viewData.item_id;
		formData.conditions = viewData.conditions;
		formData.route_action_name = viewData.route_action_id?.action_name;

		return formData;
	}
}
