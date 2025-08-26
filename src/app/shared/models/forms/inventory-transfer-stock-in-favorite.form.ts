import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryTransferStockInFavoriteViewModel } from "../view/inventory-transfer-stock-in-favorite.view";
import { TransferRequestItemForm } from "./inventory-transfer-stock-in.form";
import { InventoryMasterStockOverviewViewModel } from "../view/inventory-master-stock-overview.view";

interface IInventoryTransferStockInFavoriteForm {
	id: FormControl<number | null> | number | null;
	favorite_id: FormControl<number | null> | number | null;
	favorite_name: FormControl<string | null> | string | null;
	transfer_request_items: FormArray<FormGroup<TransferRequestItemForm>> | TransferRequestItemForm[] | null;
	is_active: FormControl<number | null> | number | null;
}

export class InventoryTransferStockInFavoriteForm implements IInventoryTransferStockInFavoriteForm {
	id = new FormControl<number | null>(null);
	favorite_id = new FormControl<number | null>(null);
	favorite_name = new FormControl<string | null>(null);
	transfer_request_items = new FormArray<FormGroup<TransferRequestItemForm>>([], [Validators.required]);
	is_active = new FormControl<number | null>(1);
}

export class InventoryTransferStockInFavoriteFormModel {
	id: number;
	is_active: number;
	favorite_id: number;
	favorite_name: string;
	transfer_request_items: InventoryMasterStockOverviewViewModel;

	static mapFromViewModel(
		viewData: InventoryTransferStockInFavoriteViewModel
	): InventoryTransferStockInFavoriteFormModel {
		const formData = new InventoryTransferStockInFavoriteFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
