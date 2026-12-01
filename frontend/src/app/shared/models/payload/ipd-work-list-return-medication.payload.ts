import { FormGroup } from "@angular/forms";
import { IIpdWorkListReturnMedicationForm } from "../forms/ipd-work-list-return-medication.form";
import { IPDWorkListOrderType } from "@shared/enums/ipd-worklist.enum";

export class IpdWorkListReturnMedicationCreatePayload {
	order_no: number;
	order_item_id: number | undefined;
	item_id: number;
	order_type: string;
	return_notes: string | undefined;
	returned_quantity: number;

	static mapFromFormModel(
		formData: FormGroup<IIpdWorkListReturnMedicationForm>["value"],
		orderNo: number,
		orderType: IPDWorkListOrderType.CONTINUE | IPDWorkListOrderType.ONEDAY
	): IpdWorkListReturnMedicationCreatePayload {
		const payload: IpdWorkListReturnMedicationCreatePayload = new IpdWorkListReturnMedicationCreatePayload();

		payload.order_no = orderNo;
		payload.order_item_id = formData.orderItemId!;
		payload.item_id = Number(formData.drugId!);
		payload.order_type = orderType;
		payload.return_notes = formData.returnNote ?? undefined;
		payload.returned_quantity = formData.returnedQuantity!;

		return payload;
	}
}

export class IpdWorkListReturnMedicationUpdatePayload {
	order_item_id: number | undefined;
	return_notes: string | undefined;
	returned_quantity: number;

	static mapFromFormModel(
		formData: FormGroup<IIpdWorkListReturnMedicationForm>["value"],
		orderType: IPDWorkListOrderType.CONTINUE | IPDWorkListOrderType.ONEDAY
	): IpdWorkListReturnMedicationUpdatePayload {
		const payload: IpdWorkListReturnMedicationUpdatePayload = new IpdWorkListReturnMedicationUpdatePayload();

		payload.order_item_id =formData.orderItemId!
		payload.return_notes = formData.returnNote ?? undefined;
		payload.returned_quantity = formData.returnedQuantity!;
		return payload;
	}
}
