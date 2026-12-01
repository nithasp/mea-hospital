import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Injectable()
export class HomeMedicationOrderHelper {
	constructor(private _translocoService: TranslocoService) {}

	getTableColumnHeaders(): Array<ITableColumn<MedicationType>> {
		const self = this;
		const columns: ITableColumn<MedicationType>[] = [
			{
				columnLabel: this._translocoService.selectTranslate("medication_name", {}, "ipd"),
				valueFieldPath: ["drug_item_id", "item_name"],
				fieldId: "medicationName",
				width: "200px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("usage_template", {}, "ipd"),
				valueFieldPath: ["prescription_item"],
				fieldId: "usageTemplate",
				width: "398px",
				class: "[&:has(hr)]:!px-0"
			},
			{
				columnLabel: this._translocoService.selectTranslate("qty_du_v2", {}, "ipd"),
				fieldId: "qty",
				width: "80px",
				class: "[&:has(hr)]:!px-0"
			},
			{
				columnLabel: this._translocoService.selectTranslate("dur_days", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "dur",
				width: "80px",
				class: "[&:has(hr)]:!px-0"
			},
			{
				columnLabel: this._translocoService.selectTranslate("note", {}, "ipd"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "40px",
				class: "[&:has(hr)]:!px-0"
			},
			{
				columnLabel: this._translocoService.selectTranslate("outlet", {}, "ipd"),
				valueFieldPath: ["outlet_id", "outlet_id"],
				fieldId: "outlet",
				width: "72px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("order_by", {}, "ipd"),
				valueFieldPath: ["created_by_name"],
				fieldId: "orderedBy",
				width: "80px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("price", {}, "ipd"),
				valueFieldPath: ["price"],
				fieldId: "price",
				width: "110px"
			}
		];

		return columns;
	}
}

type MedicationType = PatientOrderViewModel["medication"][0];
