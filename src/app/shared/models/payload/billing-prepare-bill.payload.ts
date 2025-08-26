import { FormGroup } from "@angular/forms";
import { IOpdBillingPrepareBillForm } from "../forms/opd-billing-prepare-bill.form";
import { CoverTypeEnum } from "@shared/enums/cover-type.enum";
import { formatDate } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

interface IPatientBillItemsRequest {
	bill_id: number | null;
	item_id: number;
	item_name: string;
	item_type: string;
	bill_income_type_id: number;
	bill_income_type_name: string;
	qty: number;
	item_price: number;
	total_amount: number;
	discount_amount: number;
	round_off_amount: number;
	item_total_amount: number;
	order_no: number;
	price_parameter: string;
	order_item_id: number;
	plan: number | null;
	self_pay: number | null;
	cover_type: number;
	payment_by: string;
	item_level: number;
	is_cover: number;
	discount_percentage: number;
	reimbursement_price: number;
	reimbursement_added: string;
	item_billing_status: string;
	order_item_status: string;
	is_excess: number;
}

export class BillingPrepareBillPayload {
	patient_id: number;
	visit_id: number;
	station_uuid: string;
	bill_notes: string;
	cashier_name: string;
	payment_area: string;
	statement_from: string | null;
	statement_to: string | null;
	patient_bill_items_requests: IPatientBillItemsRequest[];

	static mapFromFormModel(
		formData: FormGroup<IOpdBillingPrepareBillForm>["value"],
		patientId: number,
		visitId: number,
		stationUlid: string,
		cashierName: string,
		paymentArea: string,
		statementFrom: string | null = null,
		statementTo: string | null = null
	): BillingPrepareBillPayload {
		const payload: BillingPrepareBillPayload = new BillingPrepareBillPayload();

		payload.patient_id = patientId;
		payload.visit_id = visitId;
		payload.station_uuid = stationUlid;
		payload.bill_notes = "";
		payload.cashier_name = cashierName;
		payload.payment_area = paymentArea;
		payload.statement_from = statementFrom ? `${formatDate(statementFrom, DAYJS_DATE_FORMAT_SLASH)} 00:00:00` : null;
		payload.statement_to = statementTo ? `${formatDate(statementTo, DAYJS_DATE_FORMAT_SLASH)} 23:59:59` : null;

		payload.patient_bill_items_requests = formData.items!.map(element => {
			const patientBillItemsRequest: IPatientBillItemsRequest = {
				bill_id: element.billId ?? null,
				item_id: element.itemId!,
				item_name: element.name!,
				item_type: element.itemType!,
				bill_income_type_id: element.incomeTypeId!,
				bill_income_type_name: element.incomeType!,
				qty: element.qty ?? 0,
				item_price: element.price ?? 0,
				total_amount: (element.qty ?? 0) * (element.price ?? 0),
				discount_amount: element.discount ?? 0,
				round_off_amount: element.round ?? 0,
				item_total_amount: element.amount ?? 0,
				order_no: element.orderNo!,
				price_parameter: "",
				order_item_id: element.orderId!,
				plan: element.planId ? element.planId : null,
				self_pay: element.planId ? null : 1,
				cover_type: element.coverTypeId!,
				payment_by: element.paymentBy!,
				item_level: 0,
				is_cover: 0,
				discount_percentage: 0,
				reimbursement_price:
					element.coverTypeName === CoverTypeEnum.REIMBURSABLE ||
					element.coverTypeName === CoverTypeEnum.SELF_PAY_REIMBURSABLE
						? element.amount ?? 0
						: 0,
				reimbursement_added: "",
				item_billing_status: element.billingStatus?.name!,
				order_item_status: element.orderItemStatus!,
				is_excess: element.isExcessItem ? 1 : 0
			};

			return patientBillItemsRequest;
		});

		return payload;
	}
}
