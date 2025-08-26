import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { IIncomeTypeForm } from "@shared/models/forms/billing-invoice-management-custom-invoice.form";
import {
	IBillingItemViewModel,
	IIncomeTypeResponseViewModel,
	IPlanColumnViewModel
} from "@shared/models/view/billing-payment.view";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { of } from "rxjs";

@Injectable()
export class MedicalInvoiceFormDialogHelper {
	constructor(private _translocoService: TranslocoService, private _pricePipe: PricePipe) {}

	getTableColumnHeaders(planColumns: Array<IPlanColumnViewModel>): Array<ITableColumn<FormGroup<IIncomeTypeForm>>> {
		const self = this;
		const columns: Array<ITableColumn<FormGroup<IIncomeTypeForm>>> = [
			{
				columnLabel: this._translocoService.selectTranslate("income_type", {}, "billing"),
				fieldId: "incomeType",
				width: "70%",
				class: `!text-end`,
				showExpand: true,
				formatter(rowData: FormGroup<IIncomeTypeForm>) {
					return rowData.value.incomeTypeViewData?.incomeTypeName;
				}
			},
			...planColumns.map(element => {
				return {
					columnLabel: of(""),
					fieldId: element.planName,
					meta: element,
					width: "15%",
					padding: "0",
					class: `!text-end`,
					formatter(rowData: FormGroup<IIncomeTypeForm>) {
						const data = rowData.value.incomeTypeViewData as any;

						if (typeof data[element.key!] === "number") {
							return self._pricePipe.transform(data[element.key!] ?? 0);
						} else {
							const value = data[element.key!]?.get(element.planName);
							const price = value?.reimbursableAmount ?? value?.selfPayReimbursableAmount ?? 0;

							return self._pricePipe.transform(price);
						}
					}
				};
			}),
			{
				columnLabel: this._translocoService.selectTranslate("note", {}, "billing"),
				fieldId: "note",
				width: "15%",
				class: `!text-center`
			}
		];

		return columns;
	}

	getIncomeTypeDetailTableColumnHeaders(): Array<ITableColumn<IBillingItemViewModel>> {
		const self = this;
		const columns: Array<ITableColumn<IBillingItemViewModel>> = [
			{
				columnLabel: this._translocoService.selectTranslate("items_and_services", {}, "billing"),
				valueFieldPath: ["itemName"],
				fieldId: "itemName",
				width: "50%",
				showExpand: true,
				class: `!ps-[52px]`
			},
			{
				columnLabel: this._translocoService.selectTranslate("qty", {}, "billing"),
				valueFieldPath: ["qty"],
				fieldId: "qty",
				width: "10%",
				class: `!text-end`
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_per_unit_baht", {}, "billing"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "10%",
				class: `!text-end`,
				formatter(rowData: IBillingItemViewModel, colDef) {
					return self._pricePipe.transform(rowData.price);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("total_baht", {}, "billing"),
				valueFieldPath: ["total"],
				fieldId: "total",
				width: "30%",
				class: `!text-end`,
				formatter(rowData: IBillingItemViewModel, colDef) {
					return self._pricePipe.transform(rowData.total);
				}
			}
			// {
			// 	columnLabel: this._translocoService.selectTranslate("discount_baht", {}, "billing"),
			// 	valueFieldPath: ["discount"],
			// 	fieldId: "discount",
			// 	width: "80px",
			// 	class: `!text-end`,
			// 	formatter(rowData: IBillingItemViewModel, colDef) {
			// 		return `${rowData.discount ? "- " : ""}${self._pricePipe.transform(rowData.discount)}`;
			// 	}
			// },
			// {
			// 	columnLabel: this._translocoService.selectTranslate("round", {}, "billing"),
			// 	valueFieldPath: ["round"],
			// 	fieldId: "round",
			// 	width: "80px",
			// 	class: `!text-end`,
			// 	formatter(rowData: IBillingItemViewModel, colDef) {
			// 		return self._pricePipe.transform(rowData.round);
			// 	}
			// },
			// {
			// 	columnLabel: this._translocoService.selectTranslate("billable_baht", {}, "billing"),
			// 	valueFieldPath: ["billableAmount"],
			// 	fieldId: "billableAmount",
			// 	width: "100px",
			// 	class: `!text-end`,
			// 	formatter(rowData: IBillingItemViewModel, colDef) {
			// 		return self._pricePipe.transform(rowData.billableAmount);
			// 	}
			// }
		];

		return columns;
	}
}
