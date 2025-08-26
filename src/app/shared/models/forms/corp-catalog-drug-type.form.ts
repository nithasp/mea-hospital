import { FormControl, Validators } from "@angular/forms";
import { CorpCatalogDrugTypeViewModel } from "../view/corp-catalog-drug-type.view";

interface ICorpCatalogDrugTypeForm {
	id: FormControl<number | null> | number | null;
	drug_name: FormControl<string | null> | string | null;
	drug_description: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class CorpCatalogDrugTypeForm implements ICorpCatalogDrugTypeForm {
	id = new FormControl<number | null>(null);
	drug_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	drug_description = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogDrugTypeFormModel implements ICorpCatalogDrugTypeForm {
	id: number;
	drug_name: string;
	drug_description: string;
	is_active: number;

	static mapFromViewModel(viewData: CorpCatalogDrugTypeViewModel): CorpCatalogDrugTypeFormModel {
		const formData = new CorpCatalogDrugTypeFormModel();
		formData.id = viewData.id;
		formData.drug_name = viewData.drug_name;
		formData.drug_description = viewData.drug_description;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
