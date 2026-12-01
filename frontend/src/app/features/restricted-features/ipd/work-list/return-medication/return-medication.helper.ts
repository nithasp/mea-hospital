import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { FilterEnum } from "@shared/enums/filter.enum";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IIpdWorkListReturnMedicationView } from "@shared/models/view/ipd-work-list-return-medication.view";
import { IIpdWorkListReturnedMedicationView } from "@shared/models/view/ipd-work-list-returned-medication.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { of } from "rxjs";

@Injectable()
export class ReturnMedicationHelper {
	constructor(private _translocoService: TranslocoService) {}

	getTableColumnHeaders(): Array<ITableColumn<IIpdWorkListReturnMedicationView>> {
		const columns: Array<any> = [
			{
				columnLabel: this._translocoService.selectTranslate("order_date", {}, "ipd"),
				valueFieldPath: ["orderDate"],
				fieldId: "orderDate",
				width: "78px",
				showExpand: true,
				showExpandFunction: (
					rowData: IIpdWorkListReturnMedicationView,
					colDef?: ITableColumn<IIpdWorkListReturnMedicationView, "orderDate">
				) => {
					return of(rowData.hasReturnedList ?? false);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("item_id", {}, "ipd"),
				valueFieldPath: ["itemId"],
				fieldId: "itemId",
				width: "78px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("medication_name", {}, "ipd"),
				valueFieldPath: ["medicationName"],
				fieldId: "medicationName",
				width: "436px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("dispensed", {}, "ipd"),
				valueFieldPath: ["dispensed"],
				fieldId: "dispensed",
				width: "78px",
				formatter(rowData: IIpdWorkListReturnMedicationView) {
					return rowData.dispensed ? `${rowData.dispensed} ${rowData.medicationUnit}` : "-";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("returned", {}, "ipd"),
				valueFieldPath: ["returned"],
				fieldId: "returned",
				width: "78px",
				formatter(rowData: IIpdWorkListReturnMedicationView) {
					return rowData.returned ? `${rowData.returned} ${rowData.medicationUnit}` : "-";
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("batch_no", {}, "ipd"),
				valueFieldPath: ["batchNo"],
				fieldId: "batchNo",
				width: "78px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("outlet", {}, "ipd"),
				valueFieldPath: ["outlet"],
				fieldId: "outlet",
				width: "78px"
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "ipd"),
				fieldId: "action",
				width: "100px"
			}
		];

		return columns;
	}

	getSubReturnMedicationTableColumnHeaders(): Array<ITableColumn<IIpdWorkListReturnedMedicationView>> {
		const columns: Array<ITableColumn<IIpdWorkListReturnedMedicationView>> = [
			{
				columnLabel: this._translocoService.selectTranslate("returned_qty", {}, "ipd"),
				valueFieldPath: ["returned"],
				fieldId: "qty",
				class: "!text-center !bg-accent-100",
				headerCellClass: "!inline-flex"
			},
			{
				columnLabel: this._translocoService.selectTranslate("batch_no", {}, "ipd"),
				valueFieldPath: ["batchNo"],
				fieldId: "batchNo",
				class: "!bg-accent-100"
			},
			{
				columnLabel: this._translocoService.selectTranslate("outlet", {}, "ipd"),
				valueFieldPath: ["outlet"],
				fieldId: "outlet",
				class: "!bg-accent-100"
			},
			{
				columnLabel: this._translocoService.selectTranslate("returned_date", {}, "ipd"),
				valueFieldPath: ["returnedDate"],
				fieldId: "returnedDate",
				class: "!bg-accent-100"
			},
			{
				columnLabel: this._translocoService.selectTranslate("returned_by", {}, "ipd"),
				valueFieldPath: ["returnedBy"],
				fieldId: "returnedBy",
				class: "!bg-accent-100"
			},
			{
				columnLabel: this._translocoService.selectTranslate("returned_status", {}, "ipd"),
				valueFieldPath: ["returnedStatus"],
				fieldId: "returnedStatus",
				class: "!bg-accent-100"
			},
			{
				columnLabel: of(""),
				fieldId: "action",
				width: "auto",
				class: "!bg-accent-100"
			}
		];

		return columns;
	}

	getFilterConfigSearch(): IFilterConfig[] {
		const filters: Array<IFilterConfig> = [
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
							id: "item_name",
							displayValue$: this._translocoService.selectTranslate("medication_name", {}, "ipd"),
							value: "medicationName"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];

		return filters;
	}
}
