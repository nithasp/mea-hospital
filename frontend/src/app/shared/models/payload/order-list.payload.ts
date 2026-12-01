import { OrderListFormModel } from "../forms/order-list.form";

export class OrderListPayload {
	id?: number;
	is_active: number;

	static mapFromFormModel(formData: OrderListFormModel): OrderListPayload {
		const payload = new OrderListPayload();

		if (formData.id) payload.id = formData.id;
		payload.is_active = Number(formData.is_active);

		return payload;
	}
}
