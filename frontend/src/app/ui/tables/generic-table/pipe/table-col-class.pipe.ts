import { KeyValueChangeRecord, Pipe, PipeTransform } from "@angular/core";

import { ITableColumn } from "../model/generic-table.model";

@Pipe({
	name: "colClass"
})
export class TableColClassPipe implements PipeTransform {
	transform<T>(
		colDef: ITableColumn<T>,
		rowData?: Record<string, any>,
		rowChangeRecord?: KeyValueChangeRecord<string, any>,
		currentValue?: any
	): string {
		if (typeof colDef.class === "string") {
			return colDef.class;
		} else if (typeof colDef.class === "function") {
			return colDef.class(rowData, colDef);
		}
		return "";
	}
}
