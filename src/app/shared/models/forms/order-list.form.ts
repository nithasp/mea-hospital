import { FormControl, FormGroup } from "@angular/forms";

import { OrderListViewModel } from "../view/order-list.view";

interface IOrderListForm {
	id: FormControl<number | null> | number | null;
	is_active: FormControl<number | null> | number | null;
}

export class OrderListForm implements IOrderListForm {
	id = new FormControl<number | null>(null);
	is_active = new FormControl<number | null>(1);
}

export class OrderListFormModel {
	id: number;
	is_active: number;

	static mapFromViewModel(viewData: OrderListViewModel): OrderListFormModel {
		const formData = new OrderListFormModel();

		formData.id = viewData.id;
		formData.is_active = viewData.is_active;

		return formData;
	}
}
