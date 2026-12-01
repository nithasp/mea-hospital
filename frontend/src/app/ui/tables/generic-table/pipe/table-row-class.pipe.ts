import { Pipe, PipeTransform } from "@angular/core";

import { ITableRowClassFormatter } from "../model/generic-table.model";

@Pipe({
	name: "rowClass"
})
export class TableRowClassPipe implements PipeTransform {
	transform(
		rowData: Record<string, any>,
		index: number,
		dataIndex: number,
		rowClassFormatter?: ITableRowClassFormatter
	): string {
		const rowIndex = typeof index === "undefined" ? dataIndex : index;
		const classList: string[] = rowIndex % 2 === 1 ? ["mat-row-odd"] : [];
		if (rowClassFormatter) {
			for (const key of Object.keys(rowClassFormatter)) {
				if (rowClassFormatter[key](rowData, rowIndex)) {
					classList.push(key);
				}
			}
		}
		return classList.join(" ");
	}
}
