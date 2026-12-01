import { Injectable } from "@angular/core";

import { ITableColumn } from "../model/generic-table.model";

@Injectable()
export class GenericTableService {
	getCellValue<T>(rowData: Record<string, any>, colDef: ITableColumn<T>): string {
		const fieldPath = colDef.valueFieldPath ? (colDef.valueFieldPath as string[]) : [];
		let tmp: any = "";
		fieldPath.forEach((key: string, i: number) => {
			if (i === 0) {
				tmp = rowData[key];
			} else {
				tmp = tmp && tmp[key];
			}
		});
		return tmp;
	}

	getColData<T>(data: any[], colDef: ITableColumn<T>): any[] {
		return data.map(rowData => this.getCellValue(rowData, colDef));
	}

	isContainHTML(value: string) {
		return /<\/?[a-z][\s\S]*>/i.test(value);
	}
}
