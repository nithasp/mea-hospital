import { FormControl, Validators } from "@angular/forms";
import { CorpCatalogSpecimenViewModel } from "../view/corp-catalog-specimen.view";

interface ICorpCatalogSpecimenForm {
	id: FormControl<number | null> | number | null;
	specimen_id: FormControl<string | null> | string | null;
	specimen_detail: FormControl<string | null> | string | null;
	module: FormControl<string | null> | string | null;
	type: FormControl<string | null> | string | null;
	is_active: FormControl<boolean | null> | boolean | null;
}

export class CatalogSpecimenForm implements ICorpCatalogSpecimenForm {
	id = new FormControl<number | null>(null);
	specimen_id = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	specimen_detail = new FormControl<string | null>(null);
	module = new FormControl<string | null>("Radiology");
	type = new FormControl<string | null>("item");
	is_active = new FormControl<boolean | null>(null);
}

export class CorpCatalogSpecimenFormModel implements ICorpCatalogSpecimenForm {
	id: number;
	specimen_id: string;
	specimen_detail: string;
	module: string;
	type: string;
	is_active: boolean;

	static mapFromViewModel(viewData: CorpCatalogSpecimenViewModel): CorpCatalogSpecimenFormModel {
		const formData = new CorpCatalogSpecimenFormModel();
		formData.id = viewData.id;
		formData.specimen_id = viewData.specimen_id;
		formData.specimen_detail = viewData.specimen_detail;
		formData.module = viewData.module;
		formData.type = viewData.type;
		formData.is_active = !!viewData.is_active;
		return formData;
	}
}
