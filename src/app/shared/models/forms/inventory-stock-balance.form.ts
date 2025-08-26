import { FormControl, FormGroup, Validators } from "@angular/forms";

import { InventoryStockBalanceViewModel } from "../view/inventory-stock-balance.view";
import { InventoryStockLevelEnum } from "@shared/enums/stock-level.enum";

interface IInventoryStockBalanceForm {
	id: FormControl<number | null> | number | null;
	inventory_item_id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
	location: FormControl<string | null> | string | null;
	item_name: FormControl<string | null> | string | null;
	stock_level_id: FormControl<number | null> | number | null;
	stock_level_name: FormControl<string | null> | string | null;
	stock_level_details: FormGroup<any>;
}

export class InventoryStockBalanceForm implements IInventoryStockBalanceForm {
	id = new FormControl<number | null>(null);
	inventory_item_id = new FormControl<number | null>(null, Validators.required);
	is_active = new FormControl<number | null>(1);
	location = new FormControl<string | null>(null, Validators.pattern(/^[a-zA-Z0-9 ]*$/));
	item_name = new FormControl<string | null>(null);
	stock_level_id = new FormControl<number | null>(null, Validators.required);
	stock_level_name = new FormControl<string | null>(null, Validators.required);
	stock_level_details = new FormGroup<any>({});
}

interface IManualStockDetailsForm {
	minimum_stock_level: FormControl<number | null> | number | null;
	maximum_stock_level: FormControl<number | null> | number | null;
	reorder_level: FormControl<number | null> | number | null;
}

export class ManualStockDetailsForm implements IManualStockDetailsForm {
	minimum_stock_level = new FormControl<number | null>(null, Validators.required);
	maximum_stock_level = new FormControl<number | null>(null, Validators.required);
	reorder_level = new FormControl<number | null>(null, Validators.required);
}

export class ManualStockDetailsFormModel implements IManualStockDetailsForm {
	minimum_stock_level: number;
	maximum_stock_level: number;
	reorder_level: number;

	static mapFromViewModel(viewData: InventoryStockBalanceViewModel) {
		const formData = new ManualStockDetailsFormModel();
		formData.maximum_stock_level = viewData.max_stock_level;
		formData.minimum_stock_level = viewData.min_stock_level;
		formData.reorder_level = viewData.reorder_stock_level;

		return formData;
	}
}

interface IMprStockDetailForm {
	no_of_days: FormControl<number | null> | number | null;
	extra_code: FormControl<number | null> | number | null;
	max_code: FormControl<number | null> | number | null;
}

export class MPRStockDetailForm implements IMprStockDetailForm {
	no_of_days = new FormControl<number | null>(null, Validators.required);
	extra_code = new FormControl<number | null>(null, Validators.required);
	max_code = new FormControl<number | null>(null, Validators.required);
}

export class MPRStockDetailFormModel implements IMprStockDetailForm {
	no_of_days: number;
	extra_code: number;
	max_code: number;

	static mapFromViewModel(viewData: InventoryStockBalanceViewModel) {
		const formData = new MPRStockDetailFormModel();
		formData.no_of_days = viewData.no_of_days;
		formData.extra_code = viewData.extra_code;
		formData.max_code = viewData.max_code;

		return formData;
	}
}

export class InventoryStockBalanceFormModel {
	id: number;
	inventory_item_id: number;
	is_active: number;
	item_name: string;
	location: string;
	stock_level_id: number;
	stock_level_name: string;
	stock_level_details: ManualStockDetailsFormModel | MPRStockDetailFormModel;

	static mapFromViewModel(viewData: InventoryStockBalanceViewModel): InventoryStockBalanceFormModel {
		const formData = new InventoryStockBalanceFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;
		formData.location = viewData.location;
		formData.stock_level_id = viewData.stock_level_id;
		formData.stock_level_name = viewData.stock_level_name;
		formData.inventory_item_id = viewData.inventory_item_id;
		if (viewData.stock_level_name === InventoryStockLevelEnum.MANUAL) {
			formData.stock_level_details = ManualStockDetailsFormModel.mapFromViewModel(viewData);
		} else {
			formData.stock_level_details = MPRStockDetailFormModel.mapFromViewModel(viewData);
		}

		return formData;
	}
}

export interface IInventoryStockBalancePrepackStickerForm {
	inventory_item_id: FormControl<number | null>;
	expire_count: FormControl<number | null>;
	lang_code: FormControl<string | null>;
	items: FormGroup<any | null>;
}

export interface InventoryStockBalancePrepackStickerItem {
	qty: number;
	no_of_pack: number;
}

export class InventoryStockBalancePrepackStickerForm implements IInventoryStockBalancePrepackStickerForm {
	inventory_item_id = new FormControl<number | null>(null);
	expire_count = new FormControl<number | null>(null);
	lang_code = new FormControl<string | null>(null);
	items = new FormGroup<any>([]);
}

export class InventoryStockBalancePrepackStickerFormModel {
	inventory_item_id: number | null;
	expire_count: number;
	lang_code: string;
	items: Array<InventoryStockBalancePrepackStickerItem> | any = [];

	static mapFromViewModel(viewData: any): InventoryStockBalancePrepackStickerFormModel {
		const formData = new InventoryStockBalancePrepackStickerFormModel();
		formData.inventory_item_id = viewData.inventory_item_id;
		formData.expire_count = viewData.expire_count;
		formData.lang_code = viewData.lang_code;
		formData.items = viewData.items ?? [];
		return formData;
	}
}
