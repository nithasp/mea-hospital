import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IBillingDataTransactionHistory } from "@shared/models/interfaces/http/IBillingDataTransactionHistory";
import { Ideposit } from "@shared/models/interfaces/http/Ideposit";
import { IItemLevel } from "@shared/models/interfaces/http/IItemLevel";
import { IJavaVisit } from "@shared/models/interfaces/http/IJavaVisit";
import { IOpdBillingPayment, IPayorInvoiceBillingPayment } from "@shared/models/interfaces/http/IOpdBillingPayment";
import { IOpdPrepareBill } from "@shared/models/interfaces/http/IOpdPrepareBill";
import { IOpdPrepareBillRes } from "@shared/models/interfaces/http/IOpdPrepareBillRes";
import { IReconcile } from "@shared/models/interfaces/http/IReconcile";
import { BillPaidPayload } from "@shared/models/payload/bill-paid.payload";
import { LoginPayload } from "@shared/models/payload/login.payload";
import { OpdBillingPlanItemLevelPayload } from "@shared/models/payload/opd-billing-plan-item-level.payload";
import { BillingPrepareBillPayload } from "@shared/models/payload/billing-prepare-bill.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { map, Observable, of } from "rxjs";
import { IPayorInvoice } from "@shared/models/interfaces/http/IPayorInvoice";
import { IPayorBillingPatientFilter } from "@shared/models/interfaces/filters/IPayorBilling";

@Injectable()
export class OpdBillingHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService, private phpBaseHttpService: BaseHttpService) {}

	addDeposit(payload: any): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<any>>(`billing/deposit`, payload);
	}
	getDepositByPatientId(filter: any): Observable<IBaseV2<Ideposit>> {
		return this.baseGatewayHttpService.get<IBaseV2<Ideposit>>(`billing/deposit`, setFilter(filter));
	}
	cancelDeposit(payload: any): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`billing/deposit/update`, payload);
	}
	getDepositReceipt(filters: { id: number; lang: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(
			`billing/deposit/print/deposit-receipt/${filters.id}`,
			setFilter({ lang: filters.lang })
		);
	}

	getCancelReceipt(filters: { id: number; lang: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(
			`billing/deposit/print/refund-receipt/${filters.id}`,
			setFilter({ lang: filters.lang })
		);
	}

	getAllPatientList(filters: any): Observable<IDataV2<IJavaVisit>> {
		return this.baseGatewayHttpService
			.postWrapper<IBaseV2<IDataV2<IJavaVisit>>>(
				`billing/opd-billing/getall`,
				filters,
				ErrorHandlerEnum.APPOINTMENT_MANAGEMENT_SCHEDULED_LIST
			)
			.pipe(map(response => response.data));
	}

	getIpdBillAllPatientList(filters: any): Observable<IDataV2<IJavaVisit>> {
		return this.baseGatewayHttpService
			.postWrapper<IBaseV2<IDataV2<IJavaVisit>>>(
				`billing/opd-billing/getall`,
				filters,
				ErrorHandlerEnum.OPD_BILLING_LIST
			)
			.pipe(map(response => response.data));
	}

	getPrepareBill(visitUlid: string): Observable<IOpdPrepareBill> {
		return this.baseGatewayHttpService
			.getWrapper<IBaseV2<IOpdPrepareBill>>(`billing/opd-billing/${visitUlid}`, ErrorHandlerEnum.BILLING_PREPARE_BILL)
			.pipe(map(response => response.data));
	}

	prepareBill(payload: BillingPrepareBillPayload): Observable<IBaseV2<IOpdPrepareBillRes>> {
		return this.baseGatewayHttpService.post<IBaseV2<IOpdPrepareBillRes>>(`billing/transactions/bill`, payload);
	}

	getBillingPayment(id: number): Observable<IOpdBillingPayment> {
		return this.baseGatewayHttpService
			.getWrapper<IBaseV2<IOpdBillingPayment>>(`billing/${id}`, ErrorHandlerEnum.BILLING_PAYMENT)
			.pipe(map(response => response.data));
	}

	getBillingPaymentAllTransactions(visitId: number): Observable<IOpdBillingPayment> {
		return this.baseGatewayHttpService
			.getWrapper<IBaseV2<IOpdBillingPayment>>(
				`billing/complete/${visitId}`,
				ErrorHandlerEnum.BILLING_PAYMENT,
				setFilter({
					visitType: "OPD"
				})
			)
			.pipe(map(response => response.data));
	}

	reconcileValidation(payload: LoginPayload): Observable<IReconcile> {
		return this.phpBaseHttpService
			.post<IBase<IReconcile>>(`reconcile-bill`, payload)
			.pipe(map(response => response.data));
	}

	reconcilePreparedBill(payload: { bill_id: number; reason: string }): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`billing/transaction/bill/reconcile`, payload)
			.pipe(map(response => response.data));
	}

	reconcileBillPayment(payload: { bill_id: number; reason: string }): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`billing/transactions/billpayment/reconcile`, payload)
			.pipe(map(response => response.data));
	}

	addOutStandingBilling(visitId: number, payload: { bill_id: number; reason: string }): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`billing/outstanding/${visitId}`, payload)
			.pipe(map(response => response.data));
	}

	getItemLevelPrice(payload: OpdBillingPlanItemLevelPayload): Observable<IItemLevel> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IItemLevel>>(`billing/plan/item-level`, payload)
			.pipe(map(response => response.data));
	}

	makeBillPayment(payload: BillPaidPayload) {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`billing/transactions/billpayment`, payload)
			.pipe(map(response => response.data));
	}

	reprintReceipt(): Observable<IBaseV2<{ Pdf: any }>> {
		return this.baseGatewayHttpService.get(`admission/discharge-summary/print/cause-of-death`);
	}

	getOutstandAmount(patientId: string): Observable<{ "Outstanding Amount": number }> {
		return this.baseGatewayHttpService
			.get<IBaseV2<{ "Outstanding Amount": number }>>(`billing/outstanding/${patientId}`)
			.pipe(map(response => response.data));
	}

	mergeOutstanding(currentVisitId: number, parentVisitId: number): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(
				`billing/merge_outstanding?currentVisitId=${currentVisitId}&parentVisitId=${parentVisitId}`,
				{}
			)
			.pipe(map(response => response.data));
	}

	mergeWithoutOutstanding(currentVisitId: number): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`billing/merge_without_outstanding_bill/${currentVisitId}`, {})
			.pipe(map(response => response.data));
	}

	getTransactionHistory(visitId: string, filter: any): Observable<IBillingDataTransactionHistory[]> {
		return this.baseGatewayHttpService
			.getWrapper<IBaseV2<IBillingDataTransactionHistory[]>>(
				`billing/transactions/${visitId}/history`,
				ErrorHandlerEnum.BILLING_TRANSACTION_HISTORY_LIST
			)
			.pipe(map(response => response.data));
	}

	updateBillingnote(billId: number, notes: string): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`billing/${billId}/notes`, {
				notes
			})
			.pipe(map(response => response.data));
	}

	printVisitOrderSummary(visitId: number, isLocal: boolean): Observable<IBaseV2<{ Pdf: any }>> {
		return this.baseGatewayHttpService.get(
			`billing/OPD-IPD-OrderSummary/print/${visitId}`,
			setFilter({
				visit_type: "OPD",
				print_th: isLocal
			})
		);
	}

	printStatement(billId: number, isLocal: boolean): Observable<IBaseV2<{ Pdf: any }>> {
		return this.baseGatewayHttpService.get(
			`billing/OPD-OrderStatement/print/${billId}`,
			setFilter({
				visit_type: "OPD",
				print_th: isLocal
			})
		);
	}

	printReceipt(billId: number, isLocal: boolean, type: "Original" | "Copy"): Observable<IBaseV2<{ Pdf: any }>> {
		return this.baseGatewayHttpService.get(
			`billing/opd-billing/print/${billId}`,
			setFilter({
				th_lang: isLocal,
				type
			})
		);
	}

	printRefundSlip(patientUuid: string, billId: number, isLocal: boolean): Observable<IBaseV2<{ Pdf: any }>> {
		return this.baseGatewayHttpService.get(
			`billing/deposit/patient/refund-slip/print/${patientUuid}/${billId}`,
			setFilter({
				print_th: isLocal
			})
		);
	}

	addReprintReason(billId: number, reason: string): Observable<any> {
		return this.baseGatewayHttpService.post(`billing/transactions/bill/${billId}/reprint`, {
			reason
		});
	}

	getPayorPatientList(filters: IPayorBillingPatientFilter): Observable<IDataV2<any>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<any>>>(`billing/opd-billing/getall`, filters)
			.pipe(map(response => response.data));
	}

	getPayorPlanList(filters: any): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`payer_plan`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getInvoicePayorPlanList(filters: any): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`billing/payor/plan_name/list`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getInvoiceGeneratedList(filters: any): Observable<IDataV2<IPayorInvoice>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IPayorInvoice>>>(`billing/payor/transaction/invoice`, filters)
			.pipe(map(response => response.data));
	}

	transferBill(filters: any): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`billing/payor-billing`, filters, setFilter({ type: "OPD" }))
			.pipe(map(response => response.data));
	}

	transferAllBill(filters: IPayorBillingPatientFilter): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`billing/payor-billing/transfer-all`, filters, setFilter({ type: "OPD" }))
			.pipe(map(response => response.data));
	}

	getPayorBillingPayment(type: string, visitUlid: string, isAggregated: boolean): Observable<IOpdBillingPayment> {
		return this.baseGatewayHttpService
			.getWrapper<IBaseV2<IOpdBillingPayment>>(
				`billing/payor-billing/invoice-detail/${visitUlid}/${type}`,
				ErrorHandlerEnum.BILLING_PAYMENT,
				setFilter({ aggregated: isAggregated })
			)
			.pipe(map(response => response.data));
	}

	getPayorInvoiceBillingPayment(
		billId: number,
		payorType: string,
		payorPlanId: number
	): Observable<IPayorInvoiceBillingPayment> {
		return this.baseGatewayHttpService
			.getWrapper<IBaseV2<IPayorInvoiceBillingPayment>>(
				`billing/${billId}/${payorType}`,
				ErrorHandlerEnum.BILLING_PAYMENT,
				setFilter({ planId: payorPlanId })
			)
			.pipe(map(response => response.data));
	}
}
