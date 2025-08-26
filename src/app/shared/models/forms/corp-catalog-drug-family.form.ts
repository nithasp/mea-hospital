import { FormControl, Validators } from "@angular/forms";
import { CorpCatalogDrugFamilyViewModel } from "../view/corp-catalog-drug-family.view";

interface ICorpCatalogDrugFamilyForm {
	id: FormControl<number | null> | number | null;
	drug_family_name: FormControl<string | null> | string | null;
	drug_family_description: FormControl<string | null> | string | null;
	is_active: FormControl<boolean | null> | boolean | null;
}

export class CorpCatalogDrugFamilyForm implements ICorpCatalogDrugFamilyForm {
	id = new FormControl<number | null>(null);
	drug_family_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	drug_family_description = new FormControl<string | null>(null);
	is_active = new FormControl<boolean | null>(null);
}

export class CorpCatalogDrugFamilyFormModel implements ICorpCatalogDrugFamilyForm {
	id: number;
	drug_family_name: string;
	drug_family_description: string;
	is_active: boolean;

	static mapFromViewModel(viewData: CorpCatalogDrugFamilyViewModel): CorpCatalogDrugFamilyFormModel {
		const formData = new CorpCatalogDrugFamilyFormModel();
		formData.id = viewData.id;
		formData.drug_family_name = viewData.drug_family_name;
		formData.drug_family_description = viewData.drug_family_description;
		formData.is_active = !!viewData.is_active;

		return formData;
	}
}
