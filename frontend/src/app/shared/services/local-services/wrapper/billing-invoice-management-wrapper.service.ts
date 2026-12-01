import { Injectable } from "@angular/core";
import { BillingInvoiceManagementHttpService } from "../http/billing-invoice-management-http.service";
import { map, Observable } from "rxjs";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IBillingInvoiceManagementFilter } from "@shared/models/interfaces/filters/IBillingInvoiceManagementFilter";
import { BillingInvoiceManagementViewModel } from "@shared/models/view/billing-invoice-management.view";
import { BillingInvoiceManagementConfirmPaymentPayload } from "@shared/models/payload/billing-invoice-management-confirm-payment.payload";

@Injectable()
export class BillingInvoiceManagementWrapperService {
	constructor(private _httpService: BillingInvoiceManagementHttpService) {}

	getInvoiceList(
		invoiceStatus: "completed" | "receipt" | "bad_dept" | "pending",
		filters: IBillingInvoiceManagementFilter
	): Observable<IDataV2<BillingInvoiceManagementViewModel>> {
		return this._httpService.getInvoiceList(invoiceStatus, filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => BillingInvoiceManagementViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getCustomInvoiceList(
		invoiceStatus: "completed" | "receipt" | "bad_dept" | "pending",
		filters: IBillingInvoiceManagementFilter
	): Observable<IDataV2<BillingInvoiceManagementViewModel>> {
		return this._httpService.getCustomInvoiceList(invoiceStatus, filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => BillingInvoiceManagementViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	confirmPayment(id: number, payload: BillingInvoiceManagementConfirmPaymentPayload): Observable<string> {
		return this._httpService.confirmPayment(id, payload);
	}

	confirmBadDebt(id: number, reason: string): Observable<string> {
		return this._httpService.confirmBadDebt(id, reason);
	}

	printReceipt(
		id: number,
		isLocal: boolean,
		type: "Original" | "Copy" = "Original"
	): Observable<IBaseV2<{ Pdf: any }>> {
		return this._httpService.printReceipt(id, isLocal, type);
	}

	getCustomInvoice(id: number): Observable<any> {
		return this._httpService.getCustomInvoice(id);
	}

  getCustomReceipt(id: number): Observable<any> {
		return this._httpService.getCustomReceipt(id);
	}
}
