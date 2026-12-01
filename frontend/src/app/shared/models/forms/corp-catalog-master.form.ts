import { FormControl, Validators } from "@angular/forms";
import { CorpCatalogMasterViewModel } from "../view/corp-catalog-master.view";

interface ICorpCatalogMasterForm {
	catalog_name: FormControl<string | null> | string | null;
	catalog_desc: FormControl<string | null> | string | null;
	catalog_desc_local: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class CatalogMasterForm implements ICorpCatalogMasterForm {
	catalog_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	catalog_desc = new FormControl<string | null>(null);
	catalog_desc_local = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class CatalogMasterFormModel implements ICorpCatalogMasterForm {
	catalog_name: string;
	catalog_desc: string;
	catalog_desc_local: string;
	is_active: number;

	static mapFromViewModel(viewData: CorpCatalogMasterViewModel): CatalogMasterFormModel {
		const formData = new CatalogMasterFormModel();
		formData.catalog_name = viewData.catalog_name;
		formData.catalog_desc = viewData.catalog_desc;
		formData.catalog_desc_local = viewData.catalog_desc_local;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
