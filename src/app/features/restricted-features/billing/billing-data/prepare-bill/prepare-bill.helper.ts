import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { PrepareBillOrderItemStatusEnum } from "@shared/enums/prepare-bill-order-item-status.enum";
import { IBillingItemForm } from "@shared/models/forms/opd-billing-prepare-bill.form";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Injectable()
export class PrepareBillHelper {
	constructor(private _translocoService: TranslocoService) {}

	getTableColumnHeaders(): Array<ITableColumn<FormGroup<IBillingItemForm>>> {
		const columns: Array<ITableColumn<FormGroup<IBillingItemForm>>> = [
			{
				columnLabel: this._translocoService.selectTranslate("items_services", {}, "billing"),
				fieldId: "name",
				width: "180px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "[&:not(th)]:!text-accent-300"
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("income_type", {}, "billing"),
				fieldId: "incomeType",
				width: "200px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "[&:not(th)]:!text-accent-300"
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("order_date_time", {}, "billing"),
				fieldId: "orderDateTime",
				width: "115px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "[&:not(th)]:!text-accent-300"
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("qty", {}, "billing"),
				fieldId: "qty",
				width: "42px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "[&:not(th)]:!text-accent-300"
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_unit_baht", {}, "billing"),
				fieldId: "price",
				width: "88px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "[&:not(th)]:!text-accent-300"
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("cover_type", {}, "billing"),
				fieldId: "coverTypeId",
				width: "166px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.isExcessItem ||
						rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "!pointer-events-none"
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("total_baht", {}, "billing"),
				fieldId: "total",
				width: "80px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "[&:not(th)]:!text-accent-300"
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("discount_baht", {}, "billing"),
				fieldId: "discount",
				width: "80px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "[&:not(th)]:!text-accent-300"
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("round", {}, "billing"),
				fieldId: "round",
				width: "52px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "[&:not(th)]:!text-accent-300"
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("amount_baht", {}, "billing"),
				fieldId: "amount",
				width: "80px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "[&:not(th)]:!text-accent-300"
						: "";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("plan_name", {}, "billing"),
				fieldId: "planId",
				width: "158px",
				class: (rowData: any, colDef: any): string => {
					return rowData?.value?.isExcessItem ||
						rowData?.value?.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
						? "!pointer-events-none"
						: "";
				}
			}
		];

		return columns;
	}
}
