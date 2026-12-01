import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import {
	IBillingItemViewModel,
	IIncomeTypeResponseViewModel,
	IPlanColumnViewModel
} from "@shared/models/view/billing-payment.view";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { of } from "rxjs";

@Injectable()
export class BillingPaymentHelper {
	constructor(private _translocoService: TranslocoService, private _pricePipe: PricePipe) {}

	getTableColumnHeaders(
		planColumns: Array<IPlanColumnViewModel>,
		isView: boolean
	): Array<ITableColumn<IIncomeTypeResponseViewModel>> {
		const self = this;
		const columns: Array<ITableColumn<IIncomeTypeResponseViewModel>> = [
			{
				columnLabel: this._translocoService.selectTranslate("income_type", {}, "billing"),
				valueFieldPath: ["incomeTypeName"],
				fieldId: "incomeType",
				width: "588px",
				class: `!text-end ${isView ? "!bg-highlight" : ""}`,
				showExpand: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("total_amount_baht", {}, "billing"),
				valueFieldPath: ["totalAmount"],
				fieldId: "totalAmount",
				width: "80px",
				class: `!text-end ${isView ? "!bg-highlight" : ""}`,
				formatter(rowData: IIncomeTypeResponseViewModel, colDef) {
					return self._pricePipe.transform(rowData.totalAmount);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("discount_baht", {}, "billing"),
				valueFieldPath: ["discount"],
				fieldId: "discount",
				width: "80px",
				class: `!text-end ${isView ? "!bg-highlight" : ""}`,
				formatter(rowData: IIncomeTypeResponseViewModel, colDef) {
					return `${rowData.discount ? "- " : ""}${self._pricePipe.transform(rowData.discount)}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("round", {}, "billing"),
				valueFieldPath: ["round"],
				fieldId: "round",
				width: "80px",
				class: `!text-end ${isView ? "!bg-highlight" : ""}`,
				formatter(rowData: IIncomeTypeResponseViewModel, colDef) {
					return self._pricePipe.transform(rowData.round);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("billable_amount_baht", {}, "billing"),
				valueFieldPath: ["billableAmount"],
				fieldId: "billableAmount",
				width: "100px",
				class: `!text-end ${isView ? "!bg-highlight" : ""}`,
				formatter(rowData: IIncomeTypeResponseViewModel, colDef) {
					return self._pricePipe.transform(rowData.billableAmount);
				}
			},
			...planColumns.map(element => {
				return {
					columnLabel: of(""),
					fieldId: element.planName,
					meta: element,
					width: "150px",
					padding: "0",
					class: `!text-end ${isView ? "!bg-highlight" : ""}`,
					formatter(rowData: IIncomeTypeResponseViewModel) {
						if (typeof (rowData as any)[element.key!] === "number") {
							return self._pricePipe.transform((rowData as any)[element.key!] ?? 0);
						} else {
							const value = (rowData as any)[element.key!]?.get(element.planName);
							const price = value?.reimbursableAmount ?? value?.selfPayReimbursableAmount ?? 0;

							return self._pricePipe.transform(price);
						}
					}
				};
			})
		];

		return columns;
	}

	getIncomeTypeTableColumnHeaders(isView: boolean): Array<ITableColumn<IBillingItemViewModel>> {
		const self = this;
		const columns: Array<ITableColumn<IBillingItemViewModel>> = [
			{
				columnLabel: this._translocoService.selectTranslate("items_and_services", {}, "billing"),
				valueFieldPath: ["itemName"],
				fieldId: "itemName",
				width: "440px",
				showExpand: true,
				class: `!ps-[52px] ${isView ? "!bg-highlight" : "[&:not(td)]:!bg-blue-100"}`
			},
			{
				columnLabel: this._translocoService.selectTranslate("qty", {}, "billing"),
				valueFieldPath: ["qty"],
				fieldId: "qty",
				width: "80px",
				class: `!text-end ${isView ? "!bg-highlight" : "[&:not(td)]:!bg-blue-100"}`
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_per_unit_baht", {}, "billing"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "80px",
				class: `!text-end ${isView ? "!bg-highlight" : "[&:not(td)]:!bg-blue-100"}`,
				formatter(rowData: IBillingItemViewModel, colDef) {
					return self._pricePipe.transform(rowData.price);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("total_baht", {}, "billing"),
				valueFieldPath: ["total"],
				fieldId: "total",
				width: "80px",
				class: `!text-end ${isView ? "!bg-highlight" : "[&:not(td)]:!bg-blue-100"}`,
				formatter(rowData: IBillingItemViewModel, colDef) {
					return self._pricePipe.transform(rowData.total);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("discount_baht", {}, "billing"),
				valueFieldPath: ["discount"],
				fieldId: "discount",
				width: "80px",
				class: `!text-end ${isView ? "!bg-highlight" : "[&:not(td)]:!bg-blue-100"}`,
				formatter(rowData: IBillingItemViewModel, colDef) {
					return `${rowData.discount ? "- " : ""}${self._pricePipe.transform(rowData.discount)}`;
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("round", {}, "billing"),
				valueFieldPath: ["round"],
				fieldId: "round",
				width: "80px",
				class: `!text-end ${isView ? "!bg-highlight" : "[&:not(td)]:!bg-blue-100"}`,
				formatter(rowData: IBillingItemViewModel, colDef) {
					return self._pricePipe.transform(rowData.round);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("billable_baht", {}, "billing"),
				valueFieldPath: ["billableAmount"],
				fieldId: "billableAmount",
				width: "100px",
				class: `!text-end ${isView ? "!bg-highlight" : "[&:not(td)]:!bg-blue-100"}`,
				formatter(rowData: IBillingItemViewModel, colDef) {
					return self._pricePipe.transform(rowData.billableAmount);
				}
			},
			{
				columnLabel: of(""),
				fieldId: "empty",
				width: "360px",
				class: `!text-end ${isView ? "!bg-highlight" : "[&:not(td)]:!bg-blue-100"}`,
				formatter(rowData: IBillingItemViewModel, colDef) {
					return " ";
				}
			}
		];

		return columns;
	}
}
