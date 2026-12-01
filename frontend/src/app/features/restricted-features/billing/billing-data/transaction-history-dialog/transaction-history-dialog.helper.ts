import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { IBillingDataTransactionHistoryViewModel } from "@shared/models/view/billing-data-transaction-history.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { of } from "rxjs";

@Injectable()
export class TransactionHistoryDialogHelper {
	constructor(private _translocoService: TranslocoService) {}

	getTableColumnHeaders(): Array<ITableColumn<IBillingDataTransactionHistoryViewModel>> {
		const columns: Array<ITableColumn<IBillingDataTransactionHistoryViewModel>> = [
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "bill_status",
				show: true,
				width: "32px",
				class: (rowData: any, colDef: any): string => {
					return "!p-0 !h-[53px]";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("transaction_date", {}, "billing"),
				valueFieldPath: ["transactionDate"],
				fieldId: "transactionDate",
				width: "115px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("cashier_name_header", {}, "billing"),
				valueFieldPath: ["cashierName"],
				fieldId: "cashierName",
				width: "120px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("payment_area", {}, "billing"),
				valueFieldPath: ["paymentArea"],
				fieldId: "paymentArea",
				width: "100px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("transaction_type", {}, "billing"),
				valueFieldPath: ["transactionType"],
				fieldId: "transactionType",
				width: "140px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("reference_no", {}, "billing"),
				valueFieldPath: null,
				fieldId: "referenceNo",
				width: "115px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("status", {}, "billing"),
				valueFieldPath: ["status"],
				fieldId: "status",
				width: "110px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "billing"),
				valueFieldPath: null,
				fieldId: "action",
				width: "68px"
			}
		];

		return columns;
	}
}
