import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { FilterEnum } from "@shared/enums/filter.enum";
import { BillingInvoiceManagementListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { BillingInvoiceManagementViewModel } from "@shared/models/view/billing-invoice-management.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { Observable, switchMap } from "rxjs";
import { TAB } from "./invoice-list.component";
import { getTranslatedText } from "@shared/functions";

@Injectable()
export class InvoiceListHelper {
	constructor(private _translocoService: TranslocoService) {}

	getTableColumnHeaders(
		invoiceStatus: BillingInvoiceManagementListTypeEnum,
		tab$: Observable<TAB>
	): Array<ITableColumn<BillingInvoiceManagementViewModel>> {
		const columns: Array<ITableColumn<BillingInvoiceManagementViewModel>> = [
			{
				columnLabel: tab$.pipe(
					switchMap(tab =>
						this._translocoService.selectTranslate(
							tab === TAB.COMPANY_INVOICE ? "invoice_no" : "custom_invoice_no",
							{},
							"billing"
						)
					)
				),
				valueFieldPath: ["invoice_number"],
				fieldId: "invoice_number"
			},
			{
				columnLabel: this._translocoService.selectTranslate("invoice_date", {}, "billing"),
				valueFieldPath: ["invoice_date"],
				fieldId: "invoice_date"
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_id", {}, "billing"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id"
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_name", {}, "billing"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				formatter: (rowData: BillingInvoiceManagementViewModel, colDef?: any) => {
					return getTranslatedText(this._translocoService, rowData.patient_name, rowData.patient_name_local);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("company", {}, "billing"),
				valueFieldPath: ["company_name"],
				fieldId: "company_name",
				formatter: (rowData: BillingInvoiceManagementViewModel, colDef?: any) => {
					return getTranslatedText(
						this._translocoService,
						rowData.company_name ?? "-",
						rowData.company_name_local ?? "-"
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("plan", {}, "billing"),
				valueFieldPath: ["plan_name"],
				fieldId: "plan_name",
				formatter: (rowData: BillingInvoiceManagementViewModel, colDef?: any) => {
					return getTranslatedText(this._translocoService, rowData.plan_name ?? "-", rowData.plan_name_local ?? "-");
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("inv_amount_baht", {}, "billing"),
				valueFieldPath: ["invoice_amount"],
				fieldId: "invoice_amount"
			}
		];

		switch (invoiceStatus) {
			case BillingInvoiceManagementListTypeEnum.INVOICE_RECEIPT: {
				columns.push({
					columnLabel: this._translocoService.selectTranslate("payment_by", {}, "billing"),
					valueFieldPath: ["payment_by"],
					fieldId: "payment_by"
				});
				columns.push({
					columnLabel: this._translocoService.selectTranslate("payment_date", {}, "billing"),
					valueFieldPath: ["receipt_date"],
					fieldId: "payment_date"
				});
				break;
			}
			case BillingInvoiceManagementListTypeEnum.BAD_DEBT: {
				columns.push({
					columnLabel: this._translocoService.selectTranslate("record_date", {}, "billing"),
					valueFieldPath: ["receipt_date"],
					fieldId: "record_date"
				});
				break;
			}
		}

		return [
			...columns,
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "billing"),
				valueFieldPath: null,
				fieldId: "action",
				width: "10%"
			}
		];
	}

	getPageFilterCompactConfig(): Array<IFilterConfig> {
		const configs: Array<IFilterConfig> = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "invoice_number",
							displayValue$: this._translocoService.selectTranslate("invoice_no", {}, "billing"),
							value: "invoice_number"
						},
						{
							id: "patient_id",
							displayValue$: this._translocoService.selectTranslate("patient_id", {}, "billing"),
							value: "patient_id"
						},
						{
							id: "patient_name",
							displayValue$: this._translocoService.selectTranslate("patient_name", {}, "billing"),
							value: "patient_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];

		return configs;
	}
}
