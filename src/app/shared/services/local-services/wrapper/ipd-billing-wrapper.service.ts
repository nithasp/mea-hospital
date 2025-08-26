import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { EMPTY, map, Observable } from "rxjs";
import { DepositViewModel } from "@shared/models/view/deposit.view";
import { OPDBillingPatientViewModel } from "@shared/models/view/opd-billing.view";
import {
	IOpdBillingPrepareBillViewModel,
	OpdBillingPrepareBillViewModel
} from "@shared/models/view/opd-billing-prepare-bill.view";
import { BillingPrepareBillPayload } from "@shared/models/payload/billing-prepare-bill.payload";
import { IBillingPaymentViewModel, BillingPaymentViewModel } from "@shared/models/view/billing-payment.view";
import { IOpdPrepareBillRes } from "@shared/models/interfaces/http/IOpdPrepareBillRes";
import { LoginPayload } from "@shared/models/payload/login.payload";
import { IReconcile } from "@shared/models/interfaces/http/IReconcile";
import { OpdBillingPlanItemLevelPayload } from "@shared/models/payload/opd-billing-plan-item-level.payload";
import { BillPaidPayload } from "@shared/models/payload/bill-paid.payload";
import { BillingItemLevelViewModel, IBillingItemLevelViewModel } from "@shared/models/view/billing-item-level";
import { IBillingDataWrapperService } from "./billing-data-wrapper.service";
import { IpdBillingHttpService } from "../http/ipd-billing-http.service";
import { IpdBillingPatientViewModel } from "@shared/models/view/ipd-billing-patient.view";
import {
	BillingDataTransactionHistoryViewModel,
	IBillingDataTransactionHistoryViewModel
} from "@shared/models/view/billing-data-transaction-history.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { PayorInvoiceViewModel } from "@shared/models/view/payor-invoice.view";
import { IpdPayorViewModel } from "@shared/models/view/ipd-payor.view";

@Injectable()
export class IpdBillingWrapperService implements IBillingDataWrapperService {
	constructor(private httpService: IpdBillingHttpService, private autocompleteService: AutocompleteService) {}

	addDeposit(payload: any): Observable<IBaseV2<string>> {
		return this.httpService.addDeposit(payload);
	}

	getDepositByPatientId(filters: any): Observable<DepositViewModel> {
		return this.httpService.getDepositByPatientId(filters).pipe(
			map((response: IBaseV2<any>) => {
				return DepositViewModel.mapFromHttpModel(response.data);
			})
		);
	}

	cancelDeposit(payload: any): Observable<IBaseV2<string>> {
		return this.httpService.cancelDeposit(payload);
	}

	getDepositReceipt(filters: any): Observable<IBaseV2<{ pdf: any }>> {
		return this.httpService.getDepositReceipt(filters);
	}

	getCancelReceipt(filters: any): Observable<IBaseV2<{ pdf: any }>> {
		return this.httpService.getCancelReceipt(filters);
	}

	getAllPatientList(filters: any): Observable<IDataV2<any>> {
		return this.httpService.getAllPatientList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => IpdBillingPatientViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPrepareBill(
		id: string,
		filters: {
			dateFrom: string;
			dateTo: string;
		}
	): Observable<IOpdBillingPrepareBillViewModel> {
		return this.httpService
			.getPrepareBill(id, filters)
			.pipe(map(res => OpdBillingPrepareBillViewModel.mapFromHttpModel(res)));
	}

	prepareBill(payload: BillingPrepareBillPayload): Observable<IOpdPrepareBillRes> {
		return this.httpService.prepareBill(payload).pipe(map(response => response.data));
	}

	getBillingPayment(id: number, visitId: number): Observable<IBillingPaymentViewModel> {
		return this.httpService
			.getBillingPayment(id)
			.pipe(map(res => BillingPaymentViewModel.mapFromHttpModel(res, visitId)));
	}

	getBillingPaymentAllTransactions(visitId: number): Observable<IBillingPaymentViewModel> {
		return this.httpService
			.getBillingPaymentAllTransactions(visitId)
			.pipe(map(res => BillingPaymentViewModel.mapFromHttpModel(res, visitId)));
	}

	reconcileValidation(payload: LoginPayload): Observable<IReconcile> {
		return this.httpService.reconcileValidation(payload);
	}

	reconcilePreparedBill(payload: { bill_id: number; reason: string }): Observable<string> {
		return this.httpService.reconcilePreparedBill(payload);
	}

	reconcileBillPayment(payload: { bill_id: number; reason: string }): Observable<string> {
		return this.httpService.reconcileBillPayment(payload);
	}

	addOutStandingBilling(visitId: number, payload: { bill_id: number; reason: string }): Observable<string> {
		return this.httpService.addOutStandingBilling(visitId, payload);
	}

	getItemLevelPrice(payload: OpdBillingPlanItemLevelPayload): Observable<IBillingItemLevelViewModel> {
		return this.httpService
			.getItemLevelPrice(payload)
			.pipe(map(res => BillingItemLevelViewModel.mapFromHttpModel(res)));
	}

	makeBillPayment(payload: BillPaidPayload) {
		return this.httpService.makeBillPayment(payload);
	}

	getOutstandAmount(patientId: string) {
		return this.httpService.getOutstandAmount(patientId);
	}

	getTransactionHistory(visitId: string, filter: any): Observable<IBillingDataTransactionHistoryViewModel[]> {
		return this.httpService.getTransactionHistory(visitId, filter).pipe(
			map(response => {
				return response.map(element => BillingDataTransactionHistoryViewModel.mapFromHttpModel(element));
			})
		);
	}

	mergeOutstanding(visitId: number): Observable<any> {
		return EMPTY;
	}

	mergeWithoutOutstanding(visitId: number): Observable<any> {
		return EMPTY;
	}

	updateBillingnote(billId: number, note: string): Observable<any> {
		return this.httpService.updateBillingnote(billId, note);
	}

	printVisitOrderSummary(visitId: number, isLocal: boolean): Observable<IBaseV2<{ Pdf: any }>> {
		return this.httpService.printVisitOrderSummary(visitId, isLocal);
	}

	printStatement(billId: number, isLocal: boolean): Observable<IBaseV2<{ Pdf: any }>> {
		return this.httpService.printStatement(billId, isLocal);
	}

	printReceipt(billId: number, isLocal: boolean, type: "Original" | "Copy"): Observable<IBaseV2<{ Pdf: any }>> {
		return this.httpService.printReceipt(billId, isLocal, type);
	}

  printRefundSlip(patientUuid: string, billId: number, isLocal: boolean): Observable<IBaseV2<{ Pdf: any }>> {
		return this.httpService.printRefundSlip(patientUuid, billId, isLocal);
	}

	addReprintReason(billId: number, reason: string): Observable<any> {
		return this.httpService.addReprintReason(billId, reason);
	}

	getPayorPatientList(filters: any): Observable<any> {
		return this.httpService.getPayorPatientList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => IpdPayorViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPayorPlanList(filters: any): Observable<any> {
		return this.autocompleteService.getAutocompleteOptionsV2<{
			id: number;
			plan_name: string;
			plan_name_local: string;
		}>(this.httpService.getPayorPlanList(filters), item =>
			AutoCompleteOption.mapData<{ id: number; plan_name: string; plan_name_local: string }>(
				item,
				["id"],
				["plan_name"],
				["plan_name_local"]
			)
		);
	}

	getInvoicePayorPlanList(filters: any): Observable<any> {
		return this.autocompleteService.getAutocompleteOptionsV2<{ plan_id: number; payor_plan_name: string }>(
			this.httpService.getInvoicePayorPlanList(filters),
			item =>
				AutoCompleteOption.mapData<{ plan_id: number; payor_plan_name: string }>(item, ["plan_id"], ["payor_plan_name"])
		);
	}

	getInvoiceGeneratedList(filters: any): Observable<IDataV2<any>> {
		return this.httpService.getInvoiceGeneratedList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PayorInvoiceViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	transferBill(filters: any): Observable<any> {
		return this.httpService.transferBill(filters);
	}

	transferAllBill(filters: any): Observable<any> {
		return this.httpService.transferAllBill(filters);
	}

	getPayorBillingPayment(
		type: string,
		visitUlid: string,
		visitId: number,
		isAggregated: boolean
	): Observable<IBillingPaymentViewModel> {
		return this.httpService
			.getPayorBillingPayment(type, visitUlid, isAggregated)
			.pipe(map(res => BillingPaymentViewModel.mapFromHttpModel(res, visitId)));
	}

	getPayorInvoiceBillingPayment(
		billId: number,
		payorType: string,
		payorPlanId: number,
		visitId: number
	): Observable<IBillingPaymentViewModel> {
		return this.httpService
			.getPayorInvoiceBillingPayment(billId, payorType, payorPlanId)
			.pipe(map(res => BillingPaymentViewModel.mapFromHttpModel(res.total_consolidated_bill, visitId)));
	}
}
