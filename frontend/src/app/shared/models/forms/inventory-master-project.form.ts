import { FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryMasterProjectViewModel } from "../view/inventory-master-project.view";

interface IInventoryMasterProjectForm {
	id: FormControl<number | null> | number | null;
  project_id: FormControl<number | null> | string | null;
	project_name: FormControl<string | null> | string | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryMasterProjectForm implements IInventoryMasterProjectForm {
	id = new FormControl<number | null>(null);
  project_id = new FormControl<number | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	project_name = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	is_active = new FormControl<number | null>(1);
}

export class InventoryMasterProjectFormModel {
	id: number;
	is_active: number;
  project_id: number;
	project_name: string;

	static mapFromViewModel(viewData: InventoryMasterProjectViewModel): InventoryMasterProjectFormModel {
		const formData = new InventoryMasterProjectFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

    formData.project_id = viewData.project_id;
		formData.project_name = viewData.project_name;
    
		return formData;
	}
}
