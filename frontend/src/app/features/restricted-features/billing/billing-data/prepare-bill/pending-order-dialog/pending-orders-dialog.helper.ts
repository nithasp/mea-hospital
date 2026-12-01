import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { IBillingItemForm } from "@shared/models/forms/opd-billing-prepare-bill.form";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Injectable()
export class PendingOrdersDialogHelper {
	constructor(private _translocoService: TranslocoService) {}

	getTableColumnHeaders(): Array<ITableColumn<FormGroup<IBillingItemForm>["value"]>> {
		const columns: Array<ITableColumn<FormGroup<IBillingItemForm>["value"]>> = [
			{
				columnLabel: this._translocoService.selectTranslate("items_services", {}, "billing"),
				valueFieldPath: ["name"],
				fieldId: "name",
				width: "207px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("order_id", {}, "billing"),
				valueFieldPath: ["orderId"],
				fieldId: "orderId",
				width: "80px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("order_date_time", {}, "billing"),
				valueFieldPath: ["orderDateTime"],
				fieldId: "orderDateTime",
				width: "170px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("department", {}, "billing"),
				valueFieldPath: ["itemType"],
				fieldId: "itemType",
				width: "100px"
			},
      {
				columnLabel: this._translocoService.selectTranslate("station", {}, "billing"),
				valueFieldPath: ["stationName"],
				fieldId: "stationName",
				width: "100px"
			},
      {
				columnLabel: this._translocoService.selectTranslate("order_by", {}, "billing"),
				valueFieldPath: ["orderByName"],
				fieldId: "orderByName",
				width: "100px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("qty", {}, "billing"),
				valueFieldPath: ["qty"],
				fieldId: "qty",
				width: "32px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("price_unit_baht", {}, "billing"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "88px"
			}
		];

		return columns;
	}
}
