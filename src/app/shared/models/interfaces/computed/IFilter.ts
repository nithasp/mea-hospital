import { Observable } from "rxjs";

import { TemplateRef } from "@angular/core";
import { FilterEnum } from "@shared/enums/filter.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { IDateRange, IKeyValue } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { GroupCheckSelectFormModel } from "@ui/controls/group-check-select/group-check-select.form";
import { GroupDateFormModel } from "@ui/controls/group-date/group-date.form";
import { GroupSelectSearchFormModel } from "@ui/controls/group-select-search/group-select-search.form";
import { InputDateRangeFormModel } from "@ui/controls/input-date-range/input-date-range.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IGroupCheckSelectItem } from "@ui/shared-resources/interfaces/IGroupCheckSelectItem";
import { IGroupSelectDateItem } from "@ui/shared-resources/interfaces/IGroupSelectDateItem";
import { ICommonFiltersV2 } from "../base/IFiltersV2";

export interface IFilterConfigTabs {
	label?: string;
	label$?: Observable<string>;
	filters: IFilterConfig[];
}

export interface IFilterConfig {
	name: FilterEnum;
	type:
		| "autocomplete"
		| "group_select_search"
		| "search"
		| "date"
		| "date-tab"
		| "group_check_select"
		| "group_date"
		| "date-range"
		| "radio"
		| "multiple_checkbox"
		| "range_input";
	config:
		| IFilterInputConfig
		| IFilterGroupSelectSearchConfig
		| IFilterGroupCheckSelectConfig
		| IFilterGroupDateConfig
		| IFilterDateTabConfig
		| IFilterAutoCompleteConfig
		| IFilterDateTimeConfig
		| IFilterStatusConfig
		| IMultipleCheckboxFilterconfig
		| IRangeInputFiltersConfig;
	isGroupControl?: boolean;
	disabledOn?: FilterEnum;
	// tab filter configs
	isTabFilterConfig?: boolean;
	tabFilters?: IFilterConfigTabs[];
}

export interface IRadioButtonConfig {
	changeType?: "change" | "submit";
	displayType: "radio";
	// _TODO_ assign type generic typeW
	items: any;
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
  placeholder$?: Observable<string>;
	showCheckbox?: boolean;
	optionTemplateRef?: TemplateRef<any>;
}
export interface IMultipleCheckboxFilterconfig {
	dataObs$?: (pageConfig: ICommonFilters, search: string) => Observable<Array<AutoCompleteOption<any>>>;
	type?: MasterDataEnum;
	items: Array<AutoCompleteOption<any>>;
	changeType?: "change" | "submit";
	contentTemplateRef?: TemplateRef<any>;
	labelTemplateRef?: TemplateRef<any>;
	label$?: Observable<string>;
	headerText$?: Observable<string>;
	isPaginatedData: boolean;
	isAsyncData?: boolean;
	showSelectionCount?: boolean;
	multiple?: boolean;
}

export interface IRangeInputFiltersConfig {
	id: string;
	title$: Observable<string>;
	minInputBoxTitle$: Observable<string>;
	maxInputBoxTitle$: Observable<string>;
	maskPattern?: string;
}

export interface IFilterGroupDateConfig {
	items: Array<AutoCompleteOption<IGroupSelectDateItem>>;
	displayType: "radio" | "select";
	changeType: "change" | "submit";
	label$?: Observable<string>;
	defaultValue?: IKeyValue;
	showSelectionCount: boolean;
	showDateTab?: boolean;
	dateTabConfig?: IFilterDateTabConfig;
	isInline?: boolean;
}

export interface IFilterStatusConfig {
	items: Array<AutoCompleteOption<any>>;
	displayType: "radio";
	changeType: "change" | "submit";
	label$?: Observable<string>;
	defaultValue?: boolean | null;
	headerText$?: Observable<string>;
	options?: Array<any>;
	isDependent?: boolean;
	dependsOn: FilterEnum[];
	isIndependent: boolean;
	isReset: boolean;
	isHeaderChip: boolean;
	showHeaderTemplate: boolean;
	showFooterTemplate: boolean;
	pageSize: number;
}

export interface IFilterDateTabConfig {
	changeType?: "change" | "submit";
	displayType?: "date" | "date-range";
	defaultValue?: string | IDateRange;
	format?: string;
	minDate?: string;
	maxDate?: string;
	label?: Observable<string>;
	headerText$?: Observable<string>;
	dateRangeSeparator?: string;
	defaultView?: "month" | "year" | "multi-year";
	isReset?: boolean;
	isLabel?: boolean;
	dateRangePlaceholder?: {
		startDate$: Observable<string>;
		endDate$: Observable<string>;
	};
}

export interface IFilterGroupCheckSelectConfig {
	items: IGroupCheckSelectItem[];
	defaultValue?: IGroupCheckSelectItem;
	checkboxObs$?: () => Observable<Array<AutoCompleteOption<any>>>;
}

export interface IFilterAutoCompleteConfig {
	dataObs$?: (pageConfig: ICommonFilters, search: string) => Observable<Array<AutoCompleteOption<any>>>;
  dataObs2$?: ((pageConfig: ICommonFiltersV2) => Observable<Array<AutoCompleteOption<any>>>);
  isV2Api?: boolean;
	type?: MasterDataEnum;
	defaultValue?: string | number | boolean | string[] | number[] | boolean[] | null;
	displayOnly?: string[];
	filterOptions?: string[];
	options?: Array<AutoCompleteOption<any>>;
	placeholder$: Observable<string>;
	searchable?: boolean;
	isDependent?: boolean;
	dependsOn: FilterEnum[];
  dependencyCb: (dependencyName: FilterEnum, value: any) => {};
	isIndependent: boolean;
	isReset: boolean;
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
	dateTabInput1: InputDateRangeFormModel | string;
	dateTabInput2: InputDateRangeFormModel | string;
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
	radioInput1: boolean;
	multipleCheckbox1: string | string[] | number | number[] | boolean;
	multipleCheckbox2: string | string[] | number | number[] | boolean;
	multipleCheckbox3: string | string[] | number | number[] | boolean;
	rangeInput1: IRangeInputData;
	rangeInput2: IRangeInputData;
}

export interface IRangeInputData {
	MIN_VALUE: number;
	MAX_VALUE: number;
}

export interface ISessionStorageFilterData {
	origin: string;
	data: IFilterData;
	isFilterEmpty: boolean;
}

export interface IBtnCheckboxFilterConfig {
	buttonText$: Observable<string>;
	items: Array<AutoCompleteOption<any>>;
	label$?: Observable<string>;
	showAvatarOnValue?: boolean;
}

export interface IBtnDateFilterConfig {
	buttonText$: Observable<string>;
	label$?: Observable<string>;
}
