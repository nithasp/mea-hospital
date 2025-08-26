import { FormControl, Validators } from "@angular/forms";
import { CorpCatalogUnitViewModel } from "../view/corp-catalog-unit.view";

interface ICorpCatalogUnitForm {
	id: FormControl<number | null> | number | null;
	unit_english: FormControl<string | null> | string | null;
	unit_local: FormControl<string | null> | string | null;
	module: FormControl<string | null> | string | null;
	type: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class CorpCatalogUnitForm implements ICorpCatalogUnitForm {
	id = new FormControl<number | null>(null);
	unit_english = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	unit_local = new FormControl<string | null>(null);
	module = new FormControl<string | null>(null);
	type = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogUnitFormModel implements ICorpCatalogUnitForm {
	id: number;
	unit_english: string;
	unit_local: string;
	module: string;
	type: string;
	is_active: number;

	static mapFromViewModel(viewData: CorpCatalogUnitViewModel): CorpCatalogUnitFormModel {
		const formData = new CorpCatalogUnitFormModel();
		formData.id = viewData.id;
		formData.unit_english = viewData.unit_english;
		formData.unit_local = viewData.unit_local;
		formData.module = viewData.module;
		formData.type = viewData.type;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
