import { FormControl, Validators } from "@angular/forms";
import { parseDate } from "@shared/functions/date.functions";

interface ICorpDrugInteractionForm {
	drug_interaction_id: FormControl<number | string | null> | number | string | null;
	drug_interaction_type: FormControl<string | null> | number | string | null;
	start_date: FormControl<string | null> | string | null;
	is_active?: FormControl<number | null> | number | null;
	drug_description: FormControl<string | null> | string | null;
	drug_severity: FormControl<string | null> | string | null;
	drug_item_name_a: FormControl<string | null> | string | null;
	drug_item_name_b: FormControl<string | null> | string | null;
}

export class CorpDrugInteractionForm implements ICorpDrugInteractionForm {
	drug_interaction_id = new FormControl<number | string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	drug_interaction_type = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	start_date = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
	drug_description = new FormControl<string | null>(null);
	drug_severity = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	drug_item_name_a = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	drug_item_name_b = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
}

export class CorpDrugInteractionFormModal implements ICorpDrugInteractionForm {
	drug_interaction_id: string;
	drug_interaction_type: string;
	drug_description: string;
	drug_severity: string;
	drug_item_name_a: string;
	drug_item_name_b: string;
	start_date: string;
	is_active: number;

	static mapFromViewModel(viewData: any): CorpDrugInteractionFormModal {
		let formData = new CorpDrugInteractionFormModal();
		formData.drug_interaction_id = viewData.drug_interaction_id;
		formData.drug_interaction_type = viewData.drug_interaction_type;
		formData.drug_description = viewData.drug_description;
		formData.drug_severity = viewData.drug_severity;
		formData.drug_item_name_a = viewData.drug_item_name_a;
		formData.drug_item_name_b = viewData.drug_item_name_b;
		formData.start_date = parseDate(viewData.start_date, "YYYY-MM-DD", "DD-MM-YYYY");
		formData.is_active = +viewData.is_active;

		return formData;
	}
}
