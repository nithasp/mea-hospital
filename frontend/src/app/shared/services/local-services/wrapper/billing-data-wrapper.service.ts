import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IOpdPrepareBillRes } from "@shared/models/interfaces/http/IOpdPrepareBillRes";
import { IReconcile } from "@shared/models/interfaces/http/IReconcile";
import { BillPaidPayload } from "@shared/models/payload/bill-paid.payload";
import { LoginPayload } from "@shared/models/payload/login.payload";
import { OpdBillingPlanItemLevelPayload } from "@shared/models/payload/opd-billing-plan-item-level.payload";
import { BillingPrepareBillPayload } from "@shared/models/payload/billing-prepare-bill.payload";
import { IBillingDataTransactionHistoryViewModel } from "@shared/models/view/billing-data-transaction-history.view";
import { IBillingItemLevelViewModel } from "@shared/models/view/billing-item-level";
import { DepositViewModel } from "@shared/models/view/deposit.view";
import { IBillingPaymentViewModel } from "@shared/models/view/billing-payment.view";
import { IOpdBillingPrepareBillViewModel } from "@shared/models/view/opd-billing-prepare-bill.view";
import { Observable } from "rxjs";
import { PayorInvoiceViewModel } from "@shared/models/view/payor-invoice.view";

@Injectable()
export class BillingDataWrapperService implements IBillingDataWrapperService {
	addDeposit(payload: any): Observable<IBaseV2<string>> {
		throw new Error("Method not implemented.");
	}
	getDepositByPatientId(filters: any): Observable<DepositViewModel> {
		throw new Error("Method not implemented.");
	}
	cancelDeposit(payload: any): Observable<IBaseV2<string>> {
		throw new Error("Method not implemented.");
	}
	getDepositReceipt(filters: any): Observable<IBaseV2<{ pdf: any }>> {
		throw new Error("Method not implemented.");
	}
	getCancelReceipt(filters: any): Observable<IBaseV2<{ pdf: any }>> {
		throw new Error("Method not implemented.");
	}
	getAllPatientList(filters: any): Observable<IDataV2<any>> {
		throw new Error("Method not implemented.");
	}
	getPrepareBill(id: string, filters?: any): Observable<IOpdBillingPrepareBillViewModel> {
		throw new Error("Method not implemented.");
	}
	prepareBill(payload: BillingPrepareBillPayload): Observable<IOpdPrepareBillRes> {
		throw new Error("Method not implemented.");
	}
	getBillingPayment(id: number, visitId: number): Observable<IBillingPaymentViewModel> {
		throw new Error("Method not implemented.");
	}
	getBillingPaymentAllTransactions(visitId: number): Observable<IBillingPaymentViewModel> {
		throw new Error("Method not implemented.");
	}
	reconcileValidation(payload: LoginPayload): Observable<IReconcile> {
		throw new Error("Method not implemented.");
	}
	reconcilePreparedBill(payload: { bill_id: number; reason: string }): Observable<string> {
		throw new Error("Method not implemented.");
	}
	reconcileBillPayment(payload: { bill_id: number; reason: string }): Observable<string> {
		throw new Error("Method not implemented.");
	}
	addOutStandingBilling(visitId: number, payload: { bill_id: number; reason: string }): Observable<string> {
		throw new Error("Method not implemented.");
	}
	getItemLevelPrice(payload: OpdBillingPlanItemLevelPayload): Observable<IBillingItemLevelViewModel> {
		throw new Error("Method not implemented.");
	}
	makeBillPayment(payload: BillPaidPayload): Observable<any> {
		throw new Error("Method not implemented.");
	}
	printReceipt(
		billId: number,
		isLocal: boolean,
		type: "Copy" | "Original"
	): Observable<
		IBaseV2<{
			Pdf: any;
		}>
	> {
		throw new Error("Method not implemented.");
	}
	printRefundSlip(
		patientUuid: string,
		billId: number,
		isLocal: boolean
	): Observable<
		IBaseV2<{
			Pdf: any;
		}>
	> {
		throw new Error("Method not implemented.");
	}
	getOutstandAmount(patientId: string): Observable<any> {
		throw new Error("Method not implemented.");
	}
	mergeOutstanding(visitId: number, parentVisitId: number): Observable<any> {
		throw new Error("Method not implemented.");
	}
	mergeWithoutOutstanding(visitId: number): Observable<any> {
		throw new Error("Method not implemented.");
	}
	getTransactionHistory(visitId: string, filter: any): Observable<IBillingDataTransactionHistoryViewModel[]> {
		throw new Error("Method not implemented.");
	}
	updateBillingnote(billId: number, note: string): Observable<any> {
		throw new Error("Method not implemented.");
	}
	printVisitOrderSummary(
		visitId: number,
		isLocal: boolean
	): Observable<
		IBaseV2<{
			Pdf: any;
		}>
	> {
		throw new Error("Method not implemented.");
	}
	printStatement(
		billId: number,
		isLocal: boolean
	): Observable<
		IBaseV2<{
			Pdf: any;
		}>
	> {
		throw new Error("Method not implemented.");
	}
	addReprintReason(billId: number, reason: string): Observable<any> {
		throw new Error("Method not implemented.");
	}

	getPayorPatientList(filters: any): Observable<IDataV2<any>> {
		throw new Error("Method not implemented.");
	}

	getPayorPlanList(filters: any): Observable<any> {
		throw new Error("Method not implemented.");
	}

	getInvoicePayorPlanList(filters: any): Observable<any> {
		throw new Error("Method not implemented.");
	}

	getInvoiceGeneratedList(filters: any): Observable<IDataV2<PayorInvoiceViewModel>> {
		throw new Error("Method not implemented.");
	}

	transferBill(filters: any): Observable<any> {
		throw new Error("Method not implemented.");
	}

	transferAllBill(filters: any): Observable<any> {
		throw new Error("Method not implemented.");
	}

	getPayorBillingPayment(
		type: string,
		visitUlid: string,
		visitId: number,
		isAggregated: boolean
	): Observable<IBillingPaymentViewModel> {
		throw new Error("Method not implemented.");
	}

	getPayorInvoiceBillingPayment(
		billId: number,
		payorType: string,
		payorPlanId: number,
		visitId: number
	): Observable<IBillingPaymentViewModel> {
		throw new Error("Method not implemented.");
	}
}

export interface IBillingDataWrapperService {
	addDeposit(payload: any): Observable<IBaseV2<string>>;

	getDepositByPatientId(filters: any): Observable<DepositViewModel>;

	cancelDeposit(payload: any): Observable<IBaseV2<string>>;

	getDepositReceipt(filters: any): Observable<IBaseV2<{ pdf: any }>>;

	getCancelReceipt(filters: any): Observable<IBaseV2<{ pdf: any }>>;

	getAllPatientList(filters: any): Observable<IDataV2<any>>;

	getPrepareBill(id: string, filters?: any): Observable<IOpdBillingPrepareBillViewModel>;

	prepareBill(payload: BillingPrepareBillPayload): Observable<IOpdPrepareBillRes>;

	getBillingPayment(id: number, visitId: number): Observable<IBillingPaymentViewModel>;

	getBillingPaymentAllTransactions(visitId: number): Observable<IBillingPaymentViewModel>;

	reconcileValidation(payload: LoginPayload): Observable<IReconcile>;

	reconcilePreparedBill(payload: { bill_id: number; reason: string }): Observable<string>;

	reconcileBillPayment(payload: { bill_id: number; reason: string }): Observable<string>;

	addOutStandingBilling(visitId: number, payload: { bill_id: number; reason: string }): Observable<string>;

	getItemLevelPrice(payload: OpdBillingPlanItemLevelPayload): Observable<IBillingItemLevelViewModel>;

	makeBillPayment(payload: BillPaidPayload): Observable<any>;

	getOutstandAmount(patientId: string): Observable<any>;

	mergeOutstanding(visitId: number, parentVisitId: number): Observable<any>;

	mergeWithoutOutstanding(visitId: number): Observable<any>;

	getTransactionHistory(visitId: string, filter: any): Observable<IBillingDataTransactionHistoryViewModel[]>;

	updateBillingnote(billId: number, note: string): Observable<any>;

	printVisitOrderSummary(
		visitId: number,
		isLocal: boolean
	): Observable<
		IBaseV2<{
			Pdf: any;
		}>
	>;

	printStatement(
		billId: number,
		isLocal: boolean
	): Observable<
		IBaseV2<{
			Pdf: any;
		}>
	>;

	printReceipt(
		billId: number,
		isLocal: boolean,
		type: "Copy" | "Original"
	): Observable<
		IBaseV2<{
			Pdf: any;
		}>
	>;

	printRefundSlip(
		patientUuid: string,
		billId: number,
		isLocal: boolean
	): Observable<
		IBaseV2<{
			Pdf: any;
		}>
	>;

	addReprintReason(billId: number, reason: string): Observable<any>;

	getPayorPatientList(filters: any): Observable<IDataV2<any>>;

	getPayorPlanList(filters: any): Observable<any>;

	getInvoicePayorPlanList(filters: any): Observable<any>;

	getInvoiceGeneratedList(filters: any): Observable<IDataV2<PayorInvoiceViewModel>>;

	transferBill(filters: any): Observable<any>;

	transferAllBill(filters: any): Observable<any>;

	getPayorBillingPayment(
		type: string,
		visitUlid: string,
		visitId: number,
		isAggregated: boolean
	): Observable<IBillingPaymentViewModel>;

	getPayorInvoiceBillingPayment(
		billId: number,
		payorType: string,
		payorPlanId: number,
		visitId: number
	): Observable<IBillingPaymentViewModel>;
}
