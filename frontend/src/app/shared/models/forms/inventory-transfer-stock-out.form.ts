import { FormArray, FormControl, FormGroup } from "@angular/forms";

interface IInventoryTransferStockOutForm {
	id: FormControl<number | null>;
	transfer_request_no: FormControl<string | null>;
	requested_from: FormControl<string | null>;
	department: FormControl<string | null>;
	requester_stock_type: FormControl<string | null>;
	request_date: FormControl<string | null>;
	request_to: FormControl<string | null>;
	priority: FormControl<number | null>;
	tr_note: FormControl<string | null>;
	dispatch_note: FormControl<string | null>;
	transfer_request_item: FormArray<FormGroup<TransferRequestItemForm>>;
	is_active: FormControl<number | null>;
}

export class InventoryTransferStockOutForm implements IInventoryTransferStockOutForm {
	id = new FormControl<number | null>(null);
	transfer_request_no = new FormControl<string | null>("MT23000011");
	requested_from = new FormControl<string | null>("Operating Room Substock 1");
	department = new FormControl<string | null>("{{Department}}");
	requester_stock_type = new FormControl<string | null>("Sub stock");
	request_date = new FormControl<string | null>("20-05-2023 11:01");
	request_to = new FormControl<string | null>("Laboratory");
	priority = new FormControl<number | null>(21);
	tr_note = new FormControl<string | null>("A design system for enterprise-level products.");
	dispatch_note = new FormControl<string | null>(null);
	transfer_request_item = new FormArray<FormGroup<TransferRequestItemForm>>([
		new FormGroup(new TransferRequestItemForm())
	]);
	is_active = new FormControl<number | null>(1);
}

export class TransferRequestItemForm {
	item_id = new FormControl<number | null>(1);
	item_name = new FormControl<string | null>("test");
	item_id_item_name = new FormControl<string | null>("1/test");
	inventory_type = new FormControl<string | null>("test");
	category_type = new FormControl<string | null>("test");
	location = new FormControl<string | null>("test");
	remaining_qty = new FormControl<number | null>(10);
	required_qty = new FormControl<number | null>(20);
	dispatch_qty = new FormControl<number | null>(30);
	batch_id = new FormControl<number | null>(null);
	batch_no = new FormControl<string | null>("60012222");
	dispatch_qty_input = new FormControl<string | null>(null);
	dispatch_date_time = new FormControl<string | null>("20-05-2023 11:01");
	status = new FormControl<string | null>("Dispatch");
}
