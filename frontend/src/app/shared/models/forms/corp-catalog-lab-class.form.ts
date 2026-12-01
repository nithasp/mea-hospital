import { FormControl, Validators } from "@angular/forms";
import { CorpCatalogLabClassViewModel } from "../view/corp-catalog-lab-class.view";

interface ICorpCatalogLabClassForm {
	id: FormControl<number | null> | number | null;
	lab_class_id: FormControl<string | null> | string | null;
	lab_class_name: FormControl<string | null> | string | null;
	lab_class_description: FormControl<string | null> | string | null;
	connect_to_lis: FormControl<boolean | null> | boolean | null;
	module: FormControl<string | null> | string | null;
	type: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class CatalogLabClassForm implements ICorpCatalogLabClassForm {
	id = new FormControl<number | null>(null);
	lab_class_id = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	lab_class_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	lab_class_description = new FormControl<string | null>(null);
	connect_to_lis = new FormControl<boolean | null>(null);
	module = new FormControl<string | null>("lab");
	type = new FormControl<string | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class CorpCatalogLabClassFormModel implements ICorpCatalogLabClassForm {
	id: number;
	lab_class_id: string;
	lab_class_name: string;
	lab_class_description: string;
	connect_to_lis: boolean;
	module: string;
	type: string;
	is_active: number;

	static mapFromViewModel(viewData: CorpCatalogLabClassViewModel): CorpCatalogLabClassFormModel {
		const formData = new CorpCatalogLabClassFormModel();
		formData.id = viewData.id;
		formData.lab_class_id = viewData.lab_class_id;
		formData.lab_class_name = viewData.lab_class_name;
		formData.lab_class_description = viewData.lab_class_description;
		formData.connect_to_lis = viewData.connect_to_lis;
		formData.module = viewData.module;
		formData.type = viewData.type;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
