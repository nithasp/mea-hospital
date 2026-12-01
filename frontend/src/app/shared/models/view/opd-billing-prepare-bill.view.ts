import { ItemTypeEnum } from "@shared/enums/item-type.enum";
import {
	IOpdPrepareBill,
	IPrepareBill,
	ICoverType as ICoverTypeHttpModel,
	IPlan as IPlanHttpModel
} from "../interfaces/http/IOpdPrepareBill";
import { EnumV2CamelCaseViewModel } from "./enum-v2-camel-case.view";
import { formatLocalDateTime } from "@shared/functions";
import { PrepareBillOrderItemStatusEnum } from "@shared/enums/prepare-bill-order-item-status.enum";
import { IOutstandingStatus } from "../interfaces/http/IOpdBillingPayment";

export interface IOpdBillingPrepareBillViewModel {
	items: Array<IItem>;
	totalPrice: number;
	outstanding_status: IOutstandingStatus;
	billing_initiated: boolean;
}

export interface IItem {
	excess: IBillingItemViewModel | null;
	reimbursable: IBillingItemViewModel | null;
}

export interface IBillingItemViewModel {
	itemId: number;
	name: string;
	orderId: number;
	orderNo: number;
	incomeTypeId: number;
	incomeTypeName: string;
	incomeSequence: string;
	incomeTypeNameLocal: string;
	orderDateTime: string;
	qty: number;
	price: number;
	total: number;
	discount: number;
	reimbursementPrice: number;
	round: number;
	amount: number;
	coverTypes: Array<ICoverType>;
	plans: IPlan;
	billingStatus: EnumV2CamelCaseViewModel | null;
	orderItemStatus: PrepareBillOrderItemStatusEnum;
	itemType: ItemTypeEnum;
	stationName: string;
	orderByName: string;
	billId: number;
	cancelReason: string | null;
	medicalPackage: {
		id: number;
		package_name: string;
		package_name_th: string | null;
	} | null;
}

export interface ICoverType {
	coverTypeId: number;
	coverTypeName: string;
}

export interface IPlan {
	planId: number;
	planName: string;
	planNameLocal: string | null;
	reimburseModel: string | null;
	planCode: string;
	paymentBy: string;
}

export class OpdBillingPrepareBillViewModel implements IOpdBillingPrepareBillViewModel {
	items: IItem[];
	totalPrice: number;
	outstanding_status: IOutstandingStatus;
	billing_initiated: boolean;

	static mapFromHttpModel(httpData: IOpdPrepareBill): IOpdBillingPrepareBillViewModel {
		const viewData: IOpdBillingPrepareBillViewModel = new OpdBillingPrepareBillViewModel();

		viewData.items = (httpData.patient_bill_data_list ?? []).map(item => {
			return {
				excess: item.excess ? BillingItemViewModel.mapFromHttpModel(item.excess) : null,
				reimbursable: item.reimbursable ? BillingItemViewModel.mapFromHttpModel(item.reimbursable) : null
			};
		});
		viewData.totalPrice = (viewData.items ?? []).length
			? viewData.items
					.filter(element => element.reimbursable?.orderItemStatus !== PrepareBillOrderItemStatusEnum.CANCELLED)
					.map(element => (element.excess?.amount ?? 0) + (element.reimbursable?.amount ?? 0))
					.reduce((a, b) => a + b)
			: 0;
		viewData.outstanding_status = httpData.outstanding_status;
		viewData.billing_initiated = Boolean(httpData.billing_initiated);
		return viewData;
	}
}

export class BillingItemViewModel implements IBillingItemViewModel {
	itemId: number;
	name: string;
	orderId: number;
	orderNo: number;
	department: string;
	incomeTypeId: number;
	incomeSequence: string;
	incomeTypeName: string;
	incomeTypeNameLocal: string;
	orderDateTime: string;
	qty: number;
	price: number;
	total: number;
	discount: number;
	reimbursementPrice: number;
	round: number;
	amount: number;
	coverTypes: Array<ICoverType>;
	plans: IPlan;
	billingStatus: EnumV2CamelCaseViewModel;
	orderItemStatus: PrepareBillOrderItemStatusEnum;
	itemType: ItemTypeEnum;
	stationName: string;
	orderByName: string;
	billId: number;
	cancelReason: string | null;
	medicalPackage: {
		id: number;
		package_name: string;
		package_name_th: string | null;
	} | null;

	static mapFromHttpModel(httpData: IPrepareBill): IBillingItemViewModel {
		const viewData: IBillingItemViewModel = new BillingItemViewModel();

		viewData.itemId = httpData.item_id;
		viewData.name = httpData.item_name;
		viewData.orderId = httpData.order_item_id;
		viewData.orderNo = httpData.order_no;
		viewData.incomeTypeId = httpData.income_type_id;
		viewData.incomeSequence = httpData.income_sequence;
		viewData.incomeTypeName = httpData.income_type_name_en;
		viewData.incomeTypeNameLocal = httpData.income_type_name_th;
		viewData.orderDateTime = formatLocalDateTime(httpData.order_date_time, "DD-MM-yyyy HH:mm");
		viewData.qty = (httpData.qty ?? 0) > 0 ? httpData.qty : 1;
		viewData.price = httpData.price;
		viewData.total = httpData.total;
		viewData.discount = httpData.discount;
		viewData.reimbursementPrice = httpData.reimbursement_price;
		viewData.round = httpData.round;
		viewData.amount = httpData.amount;
		viewData.coverTypes = httpData.cover_type.map(element => CoverType.mapFromHttpModel(element));
		viewData.plans = Plan.mapFromHttpModel(httpData.plans);
		viewData.billingStatus = httpData.billing_status
			? EnumV2CamelCaseViewModel.mapFromHttpModel(httpData.billing_status)
			: null;
		viewData.orderItemStatus = httpData.order_item_status as any;
		viewData.itemType = httpData.item_type as any;
		viewData.stationName = httpData.station_name;
		viewData.orderByName = httpData.order_by_name;
		viewData.billId = httpData.bill_id;
		viewData.cancelReason = httpData.cancel_reason;
		viewData.medicalPackage = httpData.medical_package;

		return viewData;
	}
}

export class CoverType implements ICoverType {
	coverTypeId: number;
	coverTypeName: string;

	static mapFromHttpModel(httpData: ICoverTypeHttpModel): ICoverType {
		const viewData: ICoverType = new CoverType();

		viewData.coverTypeId = httpData.cover_type_id;
		viewData.coverTypeName = httpData.cover_type_name;

		return viewData;
	}
}

export class Plan implements IPlan {
	planId: number;
	planName: string;
	planNameLocal: string | null;
	reimburseModel: string | null;
	planCode: string;
	paymentBy: string;

	static mapFromHttpModel(httpData: IPlanHttpModel): IPlan {
		const viewData: IPlan = new Plan();

		viewData.planId = httpData.plan_id ?? 0;
		viewData.planName = httpData.plan_name;
		viewData.planNameLocal = httpData.plan_name_local ?? httpData.plan_name;
		viewData.reimburseModel = httpData.reimburse_model;
		viewData.planCode = httpData.plan_code;
		viewData.paymentBy = httpData.payment_by;

		return viewData;
	}
}
