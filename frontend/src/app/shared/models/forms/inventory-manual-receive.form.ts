import moment from "moment";

import { AbstractControl, FormArray, FormControl, FormGroup, ValidatorFn, Validators } from "@angular/forms";

import { InventoryManualReceieveViewModel } from "../view/inventory-Manual";

import { mfdDateValidator } from "./inventory-manual-dispatch.form";

interface IInventoryManualReceiveForm {
	id: FormControl<number | null> | number | null;
	stock_detail: FormControl<number | null> | number | null;
	stock_manual_receive_items: FormArray<FormGroup<StockManualReceiveItemForm>> | StockManualReceiveItemForm[] | null;
	manual_receive_type: FormControl<number | null> | number | null;
	receive_from: FormControl<string | null> | number | null;
	ref_dispatch_no: FormControl<string | null> | string | null;
	received_by_uuid: FormControl<string | null> | string | null;
	received_by_name: FormControl<string | null> | string | null;
	received_note: FormControl<string | null> | number | null;
	document: FormControl<number | null> | number | null;
}

export class InventoryManualReceiveForm implements IInventoryManualReceiveForm {
	id = new FormControl<number | null>(null);
	stock_detail = new FormControl<number | null>(null);
	stock_manual_receive_items = new FormArray<FormGroup<StockManualReceiveItemForm>>([], batchInfoExpDateValidator());
	receive_from = new FormControl<string | null>(null);
	manual_receive_type = new FormControl<number | null>(null, [Validators.required]);
	ref_dispatch_no = new FormControl<string | null>(null);
	received_by_uuid = new FormControl<string | null>(null);
	received_by_name = new FormControl<string | null>(null);
	received_note = new FormControl<string | null>(null);
	document = new FormControl<number | null>(null);

	constructor() {
		// this.stock_manual_receive_items.updateValueAndValidity();
		this.stock_manual_receive_items.controls.forEach(control => {
			const batchControl = control.get("batch_info");
			const expDateControl = control.get("exp_date");

			// Re-validate `exp_date` immediately if `batch_info` changes
			batchControl?.valueChanges.subscribe(() => {
				expDateControl?.updateValueAndValidity();
				this.stock_manual_receive_items.updateValueAndValidity();
			});

			// Re-validate `stock_manual_receive_items` if `exp_date` changes
			expDateControl?.valueChanges.subscribe(() => {
				expDateControl?.updateValueAndValidity();
				this.stock_manual_receive_items.updateValueAndValidity();
			});
		});
	}
}

export class InventoryManualReceiveFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: InventoryManualReceieveViewModel): InventoryManualReceiveFormModel {
		const formData = new InventoryManualReceiveFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}

interface IStockManualReceiveItemForm {
	inventory_item_info: FormControl<number | null> | number | null;
	receive_qty: FormControl<number | null> | number | null;
	batch_info: FormControl<string | null> | string | null;
	mfd_date: FormControl<string | null> | string | null;
	exp_date: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	// // To be patched from item details
	inventory_type: FormControl<string | null> | string | null;
	unit: FormControl<string | null> | string | null;
	unit_price: FormControl<string | null> | string | null;
	location: FormControl<string | null> | string | null;
}

export class StockManualReceiveItemForm implements IStockManualReceiveItemForm {
	inventory_item_info = new FormControl<number | null>(null, [Validators.required]);
	receive_qty = new FormControl<number | null>(null);
	batch_info = new FormControl<string | null>(null, [Validators.required]);
	mfd_date = new FormControl<string | null>(null);
	exp_date = new FormControl<string | null>(null, [Validators.required]);
	note = new FormControl<string | null>(null);
	// // To be patched from item details
	inventory_type = new FormControl(null);
	unit = new FormControl(null);
	unit_price = new FormControl(null);
	location = new FormControl(null);

	constructor() {
		this.mfd_date = new FormControl<string | null>(null, [mfdDateValidator(this.exp_date)]);
		this.exp_date.valueChanges.subscribe(() => {
			this.mfd_date.updateValueAndValidity();
		});
	}
}
export class StockManualReceiveItemFormModel implements StockManualReceiveItemFormModel {
	inventory_item_info: number;

	static mapFromViewModel(viewData: any): StockManualReceiveItemFormModel {
		const formData = new StockManualReceiveItemFormModel();

		return formData;
	}
}

export function batchInfoExpDateValidator(): ValidatorFn {
	return (formArray: AbstractControl): { [key: string]: any } | null => {
		if (!(formArray instanceof FormArray)) return null;

		const batchInfoMap = new Map<string, Set<string>>();
		let hasError = false;

		(formArray as FormArray).controls.forEach((control: AbstractControl) => {
			const group = control as FormGroup;
			const batchInfo = group.get("batch_info")?.value;
			const expDate = group.get("exp_date")?.value;

			const expDateMoment = expDate ? moment(expDate) : null;

			if (batchInfo && expDateMoment?.isValid()) {
				// If batch_info already exists, check its associated exp_dates
				if (batchInfoMap.has(batchInfo)) {
					const expDates = batchInfoMap.get(batchInfo);

					// Case 1: If the exp_date already exists for this batch_info, trigger an error
					let isDuplicate = false;
					expDates?.forEach(existingDate => {
						const existingDateMoment = moment(existingDate);
						if (expDateMoment.isSame(existingDateMoment, "day")) {
							isDuplicate = true;
						}
					});

					if (isDuplicate) {
						group.get("exp_date")?.setErrors({ duplicateExpDateError: true });
						hasError = true;
					} else {
						// Case 2: If exp_date is different, add it to the Set
						expDates?.add(expDateMoment.format()); // Add the new exp_date (formatted)
						group.get("exp_date")?.setErrors(null);
					}
				} else {
					// If batch_info is not in the map, add it with the current exp_date
					batchInfoMap.set(batchInfo, new Set([expDateMoment.format()]));
					group.get("exp_date")?.setErrors(null);
				}
			}
		});

		return hasError ? { duplicateExpDateError: true } : null;
	};
}
