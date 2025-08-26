import { Observable } from "rxjs";

import { TemplateRef } from "@angular/core";
import { FilterEnum } from "@shared/enums/filter.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { IDateRange, IKeyValue } from "@shared/models/interfaces/base/IBase";
import { GroupCheckSelectFormModel } from "@ui/controls/group-check-select/group-check-select.form";
import { GroupDateFormModel } from "@ui/controls/group-date/group-date.form";
import { GroupSelectSearchFormModel } from "@ui/controls/group-select-search/group-select-search.form";
import { InputDateRangeFormModel } from "@ui/controls/input-date-range/input-date-range.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IGroupCheckSelectItem } from "@ui/shared-resources/interfaces/IGroupCheckSelectItem";
import { IGroupSelectDateItem } from "@ui/shared-resources/interfaces/IGroupSelectDateItem";

import { ICommonFilters } from "../base/IFilters";

export interface IFilterConfig {
	name: FilterEnum;
	type: "autocomplete" | "group_select_search" | "search" | "date" | "group_check_select" | "group_date" | "date-range";
	config:
		| IFilterInputConfig
		| IFilterGroupSelectSearchConfig
		| IFilterGroupCheckSelectConfig
		| IFilterGroupDateConfig
		| IFilterAutoCompleteConfig
		| IFilterDateTimeConfig;
	isGroupControl?: boolean;
	disabledOn?: FilterEnum;
}

export interface IFilterInputConfig {
	inputType: "text" | "number";
	digitsInfo?: string;
	defaultValue?: string | number;
	label?: string;
	placeholder?: string;
}

export interface IFilterGroupSelectSearchConfig {
	dataObs$?: (pageConfig: ICommonFilters, search: string) => Observable<Array<AutoCompleteOption<any>>>;
	items: Array<AutoCompleteOption<any>>;
	inputType: "text" | "number";
	changeType?: "change" | "submit";
	digitsInfo?: string;
	defaultSelectedItem?: IKeyValue;
	isMultiple: boolean;
	hasPlaceholder: boolean;
	showCheckbox?: boolean;
	optionTemplateRef?: TemplateRef<any>;
}

export interface IFilterGroupDateConfig {
	items: Array<AutoCompleteOption<IGroupSelectDateItem>>;
	displayType: "radio" | "select";
	changeType: "change" | "submit";
	label$?: Observable<string>;
	defaultValue?: IKeyValue;
}

export interface IFilterGroupCheckSelectConfig {
	items: IGroupCheckSelectItem[];
	defaultValue?: IGroupCheckSelectItem;
	checkboxObs$?: () => Observable<Array<AutoCompleteOption<any>>>;
}

export interface IFilterAutoCompleteConfig {
	dataObs$?: (pageConfig: ICommonFilters, search: string) => Observable<Array<AutoCompleteOption<any>>>;
	type?: MasterDataEnum;
	defaultValue?: string | number | boolean | string[] | number[] | boolean[] | null;
	displayOnly?: string[];
	filterOptions?: string[];
	options?: Array<AutoCompleteOption<any>>;
	placeholder$: Observable<string>;
	searchable?: boolean;
	multiple?: boolean;
	showCheckbox?: boolean;
	isPaginatedData: boolean;
	headerText$?: Observable<string>;
	isAsyncData?: boolean;
	changeType: "change" | "submit";
	preventClear?: boolean;
}

export interface IFilterDateTimeConfig {
	changeType?: "change" | "submit";
	defaultValue?: string | IDateRange;
	format?: string;
	minDate?: string;
	maxDate?: string;
	label?: Observable<string>;
	headerText$?: Observable<string>;
	dateRangePlaceholder?: {
		startDate$: Observable<string>;
		endDate$: Observable<string>;
	};
}

export interface IFilterData {
	textInput1: string | number;
	groupSelectSearch1: GroupSelectSearchFormModel;
	groupSelectSearch2: GroupSelectSearchFormModel;
	groupSelectSearch3: GroupSelectSearchFormModel;
	groupCheckSelect1: GroupCheckSelectFormModel;
	groupDate1: GroupDateFormModel;
	groupDate2: GroupDateFormModel;
	autocompleteInput1: string | string[] | number | number[] | boolean;
	autocompleteInput2: string | string[] | number | number[] | boolean;
	autocompleteInput3: string | string[] | number | number[] | boolean;
	autocompleteInput4: string | string[] | number | number[] | boolean;
	autocompleteMasterInput1: string | string[] | number | number[];
	autocompleteMasterInput2: string | string[] | number | number[];
	autocompleteMasterInput3: string | string[] | number | number[];
	autocompleteMasterInput4: string | string[] | number | number[];
	dateInput1: string;
	dateInput2: string;
	dateRangeInput1: InputDateRangeFormModel;
}

export interface ISessionStorageFilterData {
	origin: string;
	data: IFilterData;
	isFilterEmpty: boolean;
}
