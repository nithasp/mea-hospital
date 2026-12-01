import { FormControl, FormGroup } from "@angular/forms";

import { InventoryWaitingReceiveViewModel } from "../view/inventory-waiting-receive.view";

interface IInventoryWaitingReceiveForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryWaitingReceiveForm implements IInventoryWaitingReceiveForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class InventoryWaitingReceiveFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: InventoryWaitingReceiveViewModel): InventoryWaitingReceiveFormModel {
		const formData = new InventoryWaitingReceiveFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}