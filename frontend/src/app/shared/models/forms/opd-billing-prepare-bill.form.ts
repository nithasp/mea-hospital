import { FormArray, FormControl, FormGroup } from "@angular/forms";
import {
	IBillingItemViewModel,
	ICoverType,
	IOpdBillingPrepareBillViewModel
} from "../view/opd-billing-prepare-bill.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { PrepareBillOrderItemStatusEnum } from "@shared/enums/prepare-bill-order-item-status.enum";
import { EnumV2CamelCaseViewModel } from "../view/enum-v2-camel-case.view";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";

export interface IOpdBillingPrepareBillForm {
	totalPrice: FormControl<number | null>;
	items: FormArray<FormGroup<IBillingItemForm>>;
	isCompleted: FormControl<boolean | null>;
}

export interface IBillingItemForm {
	id: FormControl<string | null>;
	itemId: FormControl<number | null>;
	name: FormControl<string | null>;
	orderId: FormControl<number | null>;
	orderNo: FormControl<number | null>;
	incomeTypeId: FormControl<number | null>;
	incomeType: FormControl<string | null>;
	incomeSequence: FormControl<string | null>;
	orderDateTime: FormControl<string | null>;
	qty: FormControl<number | null>;
	price: FormControl<number | null>;
	coverTypeId: FormControl<number | null>;
	coverTypeName: FormControl<string | null>;
	coverTypes: FormControl<Array<AutoCompleteOption<any>> | null>;
	total: FormControl<number | null>;
	discount: FormControl<number | null>;
	reimbursementPrice: FormControl<number | null>;
	round: FormControl<number | null>;
	amount: FormControl<number | null>;
	planId: FormControl<number | null>;
	// plans: FormControl<Array<AutoCompleteOption<any>> | null>;
	itemType: FormControl<string | null>;
	billingStatus: FormControl<EnumV2CamelCaseViewModel | null>;
	orderItemStatus: FormControl<PrepareBillOrderItemStatusEnum | null>;
	stationName: FormControl<string | null>;
	orderByName: FormControl<string | null>;
	billId: FormControl<number | null>;
	paymentBy: FormControl<string | null>;
	excessIndex: FormControl<number | null>;
	isExcessItem: FormControl<boolean | null>;
	metaData: FormControl<IBillingItemViewModel | null>;
	cancelReason: FormControl<string | null>;
	medicalPackageId: FormControl<number | null>;
	medicalPackageName: FormControl<string | null>;
	medicalPackageNameLocal: FormControl<string | null>;
}

export class OpdBillingPrepareBillForm implements IOpdBillingPrepareBillForm {
	totalPrice: FormControl<number | null> = new FormControl(null);
	items: FormArray<FormGroup<IBillingItemForm>> = new FormArray<FormGroup<IBillingItemForm>>([]);
	isCompleted: FormControl<boolean | null> = new FormControl(false);

	static mapFromViewModel(viewData: IOpdBillingPrepareBillViewModel, visitId: number) {
		const formData: IOpdBillingPrepareBillForm = new OpdBillingPrepareBillForm();

		formData.totalPrice.setValue(viewData.totalPrice);
		formData.items = new FormArray<FormGroup<IBillingItemForm>>([]);

		viewData.items.forEach((item, index) => {
			const reimbursableItemFormGroup = item.reimbursable
				? new FormGroup(BillingItemForm.mapFromViewModel(item.reimbursable, `${index}-${item.reimbursable.name}`))
				: null;
			const excessItemFormGroup = item.excess
				? new FormGroup(BillingItemForm.mapFromViewModel(item.excess, `${index}-${item.excess.name}`))
				: null;

			if (excessItemFormGroup) {
				const itemsLength = formData.items.length + 1;

				if (reimbursableItemFormGroup) {
					reimbursableItemFormGroup.controls.excessIndex.setValue(itemsLength);
					excessItemFormGroup.controls.isExcessItem.setValue(true);

					formData.items.push(reimbursableItemFormGroup);
				}
				formData.items.push(excessItemFormGroup);
			} else {
				formData.items.push(reimbursableItemFormGroup!);
			}
		});

		let isAllItemPaid = false;
		if (
			formData.items.length &&
			formData.items.value
				.flatMap(element => element)
				.every(element => element.billingStatus?.name === BillingStatusEnum.BILL_PAID)
		) {
			isAllItemPaid = true;
		}

		formData.isCompleted.setValue(
			isAllItemPaid || viewData.outstanding_status?.current_visit_id === visitId.toString() ? true : false
		);

		return formData;
	}
}

export class BillingItemForm implements IBillingItemForm {
	id: FormControl<string | null> = new FormControl(null);
	itemId: FormControl<number | null> = new FormControl(null);
	name: FormControl<string | null> = new FormControl(null);
	orderId: FormControl<number | null> = new FormControl(null);
	orderNo: FormControl<number | null> = new FormControl(null);
	incomeTypeId: FormControl<number | null> = new FormControl(null);
	incomeType: FormControl<string | null> = new FormControl(null);
	incomeSequence: FormControl<string | null> = new FormControl(null);
	orderDateTime: FormControl<string | null> = new FormControl(null);
	qty: FormControl<number | null> = new FormControl(null);
	price: FormControl<number | null> = new FormControl(null);
	coverTypeId: FormControl<number | null> = new FormControl(null);
	coverTypeName: FormControl<string | null> = new FormControl(null);
	coverTypes: FormControl<AutoCompleteOption<any>[] | null> = new FormControl(null);
	total: FormControl<number | null> = new FormControl(null);
	discount: FormControl<number | null> = new FormControl(null);
	reimbursementPrice: FormControl<number | null> = new FormControl(null);
	round: FormControl<number | null> = new FormControl(null);
	amount: FormControl<number | null> = new FormControl(null);
	planId: FormControl<number | null> = new FormControl(null);
	itemType: FormControl<string | null> = new FormControl(null);
	billingStatus: FormControl<EnumV2CamelCaseViewModel | null> = new FormControl(null);
	orderItemStatus: FormControl<PrepareBillOrderItemStatusEnum | null> = new FormControl(null);
	stationName: FormControl<string | null> = new FormControl(null);
	orderByName: FormControl<string | null> = new FormControl(null);
	billId: FormControl<number | null> = new FormControl(null);
	paymentBy: FormControl<string | null> = new FormControl(null);
	excessIndex: FormControl<number | null> = new FormControl(null);
	isExcessItem: FormControl<boolean | null> = new FormControl(null);
	metaData: FormControl<IBillingItemViewModel | null> = new FormControl(null);
	cancelReason: FormControl<string | null> = new FormControl(null);
	medicalPackageId: FormControl<number | null> = new FormControl(null);
	medicalPackageName: FormControl<string | null> = new FormControl(null);
	medicalPackageNameLocal: FormControl<string | null> = new FormControl(null);

	static mapFromViewModel(viewData: IBillingItemViewModel, id: string) {
		const formData: IBillingItemForm = new BillingItemForm();

		formData.id = new FormControl(id);
		formData.itemId = new FormControl(viewData.itemId);
		formData.itemId = new FormControl(viewData.itemId);
		formData.name = new FormControl(viewData.name);
		formData.orderId = new FormControl(viewData.orderId);
		formData.orderNo = new FormControl(viewData.orderNo);
		formData.incomeTypeId = new FormControl(viewData.incomeTypeId);
		formData.incomeType = new FormControl(viewData.incomeTypeName);
		formData.incomeSequence = new FormControl(viewData.incomeSequence);
		formData.orderDateTime = new FormControl(viewData.orderDateTime);
		formData.qty = new FormControl(viewData.qty);
		formData.price = new FormControl(viewData.price);
		formData.coverTypeId = new FormControl(viewData.coverTypes.at(0)?.coverTypeId ?? null);
		formData.coverTypeName = new FormControl(viewData.coverTypes.at(0)?.coverTypeName ?? null);
		formData.coverTypes = new FormControl(
			viewData.coverTypes.map(item =>
				AutoCompleteOption.mapData<ICoverType>(item, ["coverTypeId"], ["coverTypeName"], ["coverTypeName"])
			)
		);
		formData.total = new FormControl(viewData.total);
		formData.discount = new FormControl(viewData.discount);
		formData.reimbursementPrice = new FormControl(viewData.reimbursementPrice);
		formData.round = new FormControl(viewData.round);
		formData.amount = new FormControl(viewData.amount);
		formData.planId = new FormControl(viewData.plans.planId ?? 0);
		formData.itemType = new FormControl(viewData.itemType);
		formData.billingStatus = new FormControl(viewData.billingStatus);
		formData.orderItemStatus = new FormControl(viewData.orderItemStatus);
		formData.stationName = new FormControl(viewData.stationName);
		formData.orderByName = new FormControl(viewData.orderByName);
		formData.billId = new FormControl(viewData.billId);
		formData.paymentBy = new FormControl(viewData.plans.paymentBy);
		formData.excessIndex = new FormControl(null);
		formData.isExcessItem = new FormControl(null);
		formData.cancelReason = new FormControl(viewData.cancelReason);
		formData.metaData = new FormControl(viewData);

		formData.medicalPackageId = new FormControl(viewData.medicalPackage?.id ?? null)
		formData.medicalPackageName = new FormControl(viewData.medicalPackage?.package_name ?? null)
		formData.medicalPackageNameLocal = new FormControl(viewData.medicalPackage?.package_name_th ?? null);

		return formData;
	}
}
