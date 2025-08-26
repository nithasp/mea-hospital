import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { CorpPharmacyItemPermissionControlViewModel } from "../view/corp-pharmacy-item-permission-control.view";
import { convertCheckValue } from "@shared/functions/utility.functions";

interface ICorpPharmacyItemPermissionControlForm {
	item_id: FormControl<number | null> | number | null;
	authorized_user: FormControl<string | boolean | null> | string | boolean | null;
	authorized_patient: FormControl<string | boolean | null> | string | boolean | null;
	authorized_payer_type: FormControl<string | boolean | null> | string | boolean | null;
	notify_unauthorized_user: FormControl<string | boolean | null> | string | boolean | null;
	type: FormControl<string | null> | string | null;
}

export class CorpPharmacyItemPermissionControlForm implements ICorpPharmacyItemPermissionControlForm {
	item_id = new FormControl<number | null>(null);
	authorized_user = new FormControl<string | boolean | null>(null);
	authorized_patient = new FormControl<string | boolean | null>(null);
	authorized_payer_type = new FormControl<string | boolean | null>(null);
	notify_unauthorized_user = new FormControl<string | boolean | null>(null);
	type = new FormControl<string | null>(null);
}

export class CorpPharmacyItemPermissionControlFormModal implements ICorpPharmacyItemPermissionControlForm {
	item_id: number | null;
	authorized_user: string | boolean;
	authorized_patient: string | boolean;
	authorized_payer_type: string | boolean;
	notify_unauthorized_user: string | boolean;
	type: string | null;

	static mapFromViewModel(
		viewData: CorpPharmacyItemPermissionControlViewModel
	): CorpPharmacyItemPermissionControlFormModal {
		let formData = new CorpPharmacyItemPermissionControlFormModal();
		formData.item_id = viewData.item_id;
		formData.authorized_user = convertCheckValue(viewData.authorized_user);
		formData.authorized_patient = convertCheckValue(viewData.authorized_patient);
		formData.authorized_payer_type = convertCheckValue(viewData.authorized_payer_type);
		formData.notify_unauthorized_user = convertCheckValue(viewData.notify_unauthorized_user);
		formData.type = viewData.type;

		return formData;
	}
}
