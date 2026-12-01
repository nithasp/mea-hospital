import { AbstractControl, FormArray, FormControl, FormGroup, ValidatorFn, Validators } from "@angular/forms";

interface IInventoryManualDispatchForm {
	stock_detail: FormControl<number | null>;
	manual_dispatch_items: FormArray<FormGroup<IManualDispatchItemForm>>;
	manual_dispatch_type: FormControl<number | null>;
	manual_dispatch_category: FormControl<number | null>;
	dispatch_to: FormControl<string | null>;
	ref_receive_id: FormControl<number | null>;
	ref_receive_no: FormControl<string | null>;
	dispatch_by_uuid: FormControl<string | null>;
	dispatch_by_name: FormControl<string | null>;
	dispatch_note: FormControl<string | null>;
	priority: FormControl<number | null>;
	document: FormControl<number | null> | number | null;
	destination_stock: FormControl<number | null>;
	manual_dispatch_to_stock_type: FormControl<number | null>;
}

interface IManualDispatchItemForm {
	inventory_item_id: FormControl<number | null>;
	dispense_qty: FormControl<number | null>;
	note: FormControl<string | null>;
	mfd_date: FormControl<string | null>;
	exp_date: FormControl<string | null>;
	batch: FormArray<FormGroup<IBatchForm>>;

	inventory_type: FormControl<number | null>;
	unit: FormControl<string | null>;
	unit_price: FormControl<string | null>;
	location: FormControl<string | null>;
	remaining_qty: FormControl<string | null>;
}
interface IBatchForm {
	id: FormControl<number | null>;
	batch_no: FormControl<string | null>;
	batch_qty: FormControl<number | null>;
}

export class InventoryManualDispatchForm implements IInventoryManualDispatchForm {
	stock_detail = new FormControl<number | null>(null);
	manual_dispatch_items = new FormArray<FormGroup<IManualDispatchItemForm>>([]);
	manual_dispatch_type = new FormControl<number | null>(null, [Validators.required]);
	manual_dispatch_category = new FormControl<number | null>(null);
	dispatch_to = new FormControl<string | null>(null);
	ref_receive_no = new FormControl<string | null>(null);
	dispatch_by_uuid = new FormControl<string | null>(null);
	dispatch_by_name = new FormControl<string | null>(null);
	dispatch_note = new FormControl<string | null>(null);
	priority = new FormControl<number | null>(null);
	document = new FormControl<number | null>(null);
	destination_stock = new FormControl<number | null>(null);
	manual_dispatch_to_stock_type = new FormControl<number | null>(null);
	ref_receive_id = new FormControl<number | null>(null);
}

export class ManualDispatchItemForm implements IManualDispatchItemForm {
	inventory_item_id = new FormControl<number | null>(null, [Validators.required]);
	dispense_qty = new FormControl<number | null>(null);
	note = new FormControl<string | null>(null);
	mfd_date = new FormControl<string | null>(null);
	exp_date = new FormControl<string | null>(null, [Validators.required]);
	batch = new FormArray<FormGroup<IBatchForm>>([]);

	// // To be patched from item details
	inventory_type = new FormControl(null);
	unit = new FormControl(null);
	unit_price = new FormControl(null);
	location = new FormControl(null);
	remaining_qty = new FormControl<string | null>(null);

	constructor() {
		this.dispense_qty = new FormControl<number | null>(null, [dispenseQtyValidator(this.remaining_qty)]);
		this.mfd_date = new FormControl<string | null>(null, [mfdDateValidator(this.exp_date)]);
		this.exp_date.valueChanges.subscribe(() => {
			this.mfd_date.updateValueAndValidity();
		});
	}
}

export class BatchForm implements IBatchForm {
	id = new FormControl<number | null>(null);
	batch_no = new FormControl<string | null>(null);
	batch_qty = new FormControl<number | null>(null);
}

export class InventoryManualDispatchFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: any): InventoryManualDispatchFormModel {
		const formData = new InventoryManualDispatchFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}

export function dispenseQtyValidator(remainingQtyControl: AbstractControl): ValidatorFn {
	return (control: AbstractControl): { [key: string]: any } | null => {
		const dispenseQty = control.value;
		const remainingQty = remainingQtyControl.value;

		if (dispenseQty != null && remainingQty != null && dispenseQty > remainingQty) {
			return { exceedsRemainingQty: true };
		}
		return null;
	};
}

export function mfdDateValidator(expDateControl: AbstractControl): ValidatorFn {
	return (mfdDateControl: AbstractControl): { [key: string]: any } | null => {
		const mfdDate = mfdDateControl.value;
		const expDate = expDateControl.value;

		if (mfdDate && expDate && new Date(mfdDate) > new Date(expDate)) {
			return { mfdAfterExp: true };
		}
		return null;
	};
}
