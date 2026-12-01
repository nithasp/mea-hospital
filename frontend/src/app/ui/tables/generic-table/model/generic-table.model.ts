import { Observable } from "rxjs";

import { TemplateRef } from "@angular/core";
import { DeepestPaths } from "@ui/shared-resources/computed-types/generic-entity";

export interface ITableColumnTypeParameter {
	currencyCode?: string;
	display?: string | boolean;
	digitsInfo?: string;
	format?: string;
	locale?: string;
	timezone?: string;
}

export interface ITableSortProp {
	arrowPosition?: "before" | "after";
	disableClear?: boolean;
	id?: string;
	start?: "asc" | "desc";
}

export interface ITableColumn<T, U extends PropertyKey = never> {
	valueFieldPath?: null | DeepestPaths<T>;
	fieldId: string;
	multiColumnLabel?: Observable<Array<string>>;
	columnLabel?: Observable<string>;
	fixed?: boolean;
	hide?: boolean;
	show?: boolean;
	disabled?: boolean;
	pinned?: TableColumnPinValue;
	clickable?: boolean;
	left?: string;
	right?: string;
	padding?: string;
	width?: string;
	minWidth?: string | number;
	maxWidth?: string | number;
	type?: "link" | "image" | "boolean" | "number" | "currency" | "percent" | "date" | "sequence";
	typeParameter?: ITableColumnTypeParameter;
	sortable?: boolean | string;
	sortProp?: ITableSortProp;
	formatter?: (rowData: any, colDef?: ITableColumn<T, U>) => any | Observable<any>;
	cellTemplate?: TemplateRef<any> | null;
	showExpand?: boolean;
	showExpandFunction?: (rowData: any, colDef?: ITableColumn<T, U>) => Observable<boolean>;
	sortingIndexNumber?: number;
	class?: string | ((rowData?: Record<string, any>, colDef?: ITableColumn<T, U>) => string);
	static?: boolean;
	isRequired?: boolean;
	fieldOptions?: any[];
	fieldOptionsTemplate?: TemplateRef<any>;
  headerCellClass?: string;
  meta?: any;
}

export interface ITableRowSelectionFormatter {
	disabled?: (rowData: any, index?: number) => boolean;
	hideCheckbox?: (rowData: any, index?: number) => boolean;
}

export interface ITableRowClassFormatter {
	[className: string]: (rowData: any, index?: number) => boolean;
}

export interface ITableRowDisabler {
	disabled?: (rowData: any, index?: number) => boolean;
}

export interface ITableCellTemplate {
	[key: string]: TemplateRef<any>;
}

export interface ITableColumnPinOption {
	label: string;
	value: TableColumnPinValue;
}

export declare type TableColumnPinValue = "left" | "right" | null;

export type GridButtonType = "raised" | "stroked" | "flat" | "icon" | "fab" | "mini-fab";
