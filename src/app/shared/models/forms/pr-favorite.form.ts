import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { PrFavoriteViewModel, PurchaseRequestItemViewModel } from "../view/pr-favorite.view";
import { IInventoryMasterInventoryItem } from "../interfaces/http/IInventoryMasterInventoryItem";

export interface IPrFavoriteForm {
	id: FormControl<number | null>;
	name: FormControl<string | null>;
	items: FormArray<FormGroup<IPrFavoriteItemForm>>;
}

export interface IPrFavoriteItemForm {
	item_id: FormControl<number | null>;
	item_name: FormControl<string | null>;
	type_id: FormControl<number | null>;
	type_name: FormControl<string | null>;
	qty: FormControl<string | null>;
	metaData: FormControl<IInventoryMasterInventoryItem | null>;
}

export class PrFavoriteForm implements IPrFavoriteForm {
	id: FormControl<number | null> = new FormControl(null);
	name: FormControl<string | null> = new FormControl(null, Validators.required);
	items: FormArray<FormGroup<IPrFavoriteItemForm>> = new FormArray<FormGroup<IPrFavoriteItemForm>>([]);

	static mapFromViewModel(viewData: PrFavoriteViewModel): IPrFavoriteForm {
		const formData: IPrFavoriteForm = new PrFavoriteForm();

		formData.id.setValue(viewData.id);
		formData.name.setValue(viewData.name);
		formData.items.setValue([]);

		for (const item of viewData.purchase_request_items) {
			const itemForm: FormGroup<IPrFavoriteItemForm> = new FormGroup(PrFavoriteItemForm.mapFromViewModel(item));

			formData.items.push(itemForm);
		}

		return formData;
	}
}

export class PrFavoriteItemForm implements IPrFavoriteItemForm {
	item_id: FormControl<number | null> = new FormControl(null, Validators.required);
	item_name: FormControl<string | null> = new FormControl(null);
	type_id: FormControl<number | null> = new FormControl(null);
	type_name: FormControl<string | null> = new FormControl(null);
	qty: FormControl<string | null> = new FormControl(null, Validators.required);
	metaData: FormControl<IInventoryMasterInventoryItem | null> = new FormControl(null);

	static mapFromViewModel(viewData: PurchaseRequestItemViewModel): IPrFavoriteItemForm {
		const formData: IPrFavoriteItemForm = new PrFavoriteItemForm();

		formData.item_id.setValue(viewData.id);
		formData.item_name.setValue(viewData.name);
		formData.type_id.setValue(viewData.type_id);
		formData.type_name.setValue(viewData.type);
		formData.qty.setValue(viewData.qty.toString());
		formData.metaData.setValue(null);

		return formData;
	}
}
