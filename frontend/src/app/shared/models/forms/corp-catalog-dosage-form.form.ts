import { FormControl, Validators } from "@angular/forms";
import { CorpCatalogDosageFormViewModel } from "../view/corp-catalog-dosage-form.view";

interface ICorpCatalogDosageForm {
	id: FormControl<number | null> | number | null;
	form_name: FormControl<string | null> | string | null;
	form_name_local: FormControl<string | null> | string | null;
	is_active: FormControl<boolean | null> | boolean | null;
}

export class CorpCatalogDosageForm implements ICorpCatalogDosageForm {
	id = new FormControl<number | null>(null);
	form_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	form_name_local = new FormControl<string | null>(null);
	is_active = new FormControl<boolean | null>(null);
}

export class CorpCatalogDosageFormModel implements ICorpCatalogDosageForm {
	id: number;
	form_name: string;
	form_name_local: string;
	is_active: boolean;

	static mapFromViewModel(viewData: CorpCatalogDosageFormViewModel): CorpCatalogDosageFormModel {
		const formData = new CorpCatalogDosageFormModel();
		formData.id = viewData.id;
		formData.form_name = viewData.form_name;
		formData.form_name_local = viewData.form_name_local;
		formData.is_active = !!viewData.is_active;

		return formData;
	}
}
