import { Observable } from "rxjs";

import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ControlSize } from "@ui/shared-resources/computed-types/controls.type";
import { IGroupSelectDateItem } from "@ui/shared-resources/interfaces/IGroupSelectDateItem";
import { ICommonFiltersV2 } from "../base/IFiltersV2";
import { TemplateRef } from "@angular/core";
import { FormControl } from "@angular/forms";
import { ChipsSize } from "@ui/chips/chips.type";
import { ICommonFilters } from "../base/IFilters";

export interface IFiltersComboConfig {
	filterName$: Observable<string>;
	showTabs: boolean;
	tabList: Array<IFiltersComboTabListConfig>;
	relationships?: { [key: string]: string };
}

export interface IFiltersComboTabListConfig {
	tabName$: Observable<string>;
	showHeaderText: boolean;
	showSelectionCount: boolean;
	headerText$: Observable<string>;
	tabFiltersConfig: Array<IFiltersComboTabFiltersConfig>;
}

export interface IFiltersComboTabFiltersConfig {
	filterType: FiltersComboEnum;
	filterConfig:
		| IFiltersComboExactDate
		| IFiltersComboDateRange
		| IFiltersComboGroupDate
		| Array<IFiltersComboSliderToggle>
		| Array<IFiltersComboRangeSlider>
		| IFiltersComboCheckbox<any>
		| IFiltersComboAutoComplete<any>
		| IFilterComboCascade;
}

export interface IFiltersComboExactDate {
	id: string;
	labelName$: Observable<string>;
	hasPlaceholder: boolean;
	placeholderName$: Observable<string>;
	headerText$?: Observable<string>;
	minDate?: string;
	maxDate?: string;
	defaultValue?: string;
	dateRangePlaceholder?: {
		startDate$: Observable<string>;
		endDate$: Observable<string>;
	};
}

export interface IFiltersComboDateRange {
	id: string;
	labelName$: Observable<string>;
	hasPlaceholder: boolean;
	placeholderName$: Observable<string>;
	headerText$?: Observable<string>;
	dateRangePlaceholder?: {
		startDate$: Observable<string>;
		endDate$: Observable<string>;
	};
}

export interface IFiltersComboGroupDate {
	id: string;
	labelName$: Observable<string>;
	hasPlaceholder: boolean;
	placeholderName$: Observable<string>;
	headerText$?: Observable<string>;
	changeType: string;
	displayType: string;
	items: Array<AutoCompleteOption<IGroupSelectDateItem>>;
	dateControlCustomClass?: string;
}

export interface IFiltersComboSliderToggle {
	id: string;
	sliderTitle: string;
	sliderTitlePosition: "before" | "after";
	sliderSize: ControlSize;
	isChecked?: boolean;
	isDisabled?: boolean;
}

export interface IFiltersComboRangeSlider {
	id: string;
	sliderTitle: string;
	sliderStartRange: number;
	sliderEndRange: number;
	minInputBoxTitle?: string;
	maxInputBoxTitle?: string;
	currencySymbol: string;
	hideSliderLabels: boolean;
	isSliderDisabled: boolean;
}

export interface IFiltersComboCheckbox<T> {
	id: string;
	labelName$: Observable<string>;
	isPaginatedData: boolean;
	isAsyncData?: boolean;
	showSelectionCount?: boolean;
	multiple?: boolean;
	isSeacrchAble?: boolean;
	dataObs$?: (pageConfig: any, search: string) => Observable<Array<T>>;
}

export interface IFiltersComboAutoComplete<T> {
	id: string;
	labelName$: Observable<string>;
	isPaginatedData: boolean;
	isAsyncData?: boolean;
	showSelectionCount?: boolean;
	multiple?: boolean;
	isSeacrchAble?: boolean;
	showCheckbox?: boolean;
	isReset?: boolean;
	isEdit?: boolean;
	isLoading?: boolean;
	options?: Array<AutoCompleteOption<T>>;
	isDependent?: boolean;
	dependentId?: string;
	dataObs$?: (pageConfig: any, search: string) => Observable<Array<AutoCompleteOption<T>>>;
  isApiBased?: boolean;
  apiCall$?: ((pageConfig: ICommonFilters, search: string) => Observable<Array<AutoCompleteOption<any>>>) | null;
  pageConfigV1?: ICommonFilters;
  isV2Apis?: boolean;
  apiCallV2$?: ((pageConfig: ICommonFiltersV2 | any) => Observable<Array<AutoCompleteOption<any>>>) | null;
  pageConfigV2?: any;
}

export interface IFilterComboAutoCompleteV2 {
	dataObs$?: (pageConfig: any, search: string) => Observable<Array<AutoCompleteOption<any>>>;
	defaultValue?: string | number | boolean | string[] | number[] | boolean[] | null;
	displayOnly?: string[];
	filterOptions?: string[];
	options?: Array<AutoCompleteOption<any>>;
	placeholder$: Observable<string>;
	searchable?: boolean;
	isDependent?: boolean;
	dependsOn?: FilterEnum[];
	isIndenpendent: boolean;
	isReset: boolean;
	multiple?: boolean;
	showCheckbox?: boolean;
	isPaginatedData: boolean;
	headerText$?: Observable<string>;
	isAsyncData?: boolean;
	preventClear?: boolean;
}

export interface IFilterComboCascade {
	id: string;
	placeholder?: string;
	parentTitle?: string;
	parentApi: (pageConfig: ICommonFiltersV2) => Observable<Array<AutoCompleteOption<any>>>;
	parentFilters: ICommonFiltersV2 | any;
	parentDefaultSelectedValue?: number;
	parentTemp?: TemplateRef<any>;
	parentContainerWidth?: string;
	childContainerWidth?: string;
	childApi: (pageConfig: ICommonFiltersV2) => Observable<Array<AutoCompleteOption<any>>>;
	childFilters: ICommonFiltersV2 | any;
	childDefaultSelectedValue?: number[] | null;
	isChildSelectionMultiple?: boolean;
	childSearchControl?: FormControl<string | null>;
	bindValuesToControl?: boolean;
	chipSize?: ChipsSize;
	displayedChipCount?: number;
	labelTemplateRef?: TemplateRef<any>;
	heightClass?: string;
	fixedWidth?: number;
	fixedHeight?: number;
	showSelectedChildChips?: boolean;
	showSelectedParentChips?: boolean;
	isChildSearchable?: boolean;
	childOptionTemplateRef?: TemplateRef<any>;
	parentOptionTemplateRef?: TemplateRef<any>;
	isCheckBoxHidden?: boolean;
	isParentCheckBoxHidden?: boolean;
	borderStyle?: string;
	showOutlineLable?: boolean;
	isDisplayDropdownIcon?: boolean;
	isV2ApiCall: boolean;
	parentId: string;
	childId: string;
	tittle$: Observable<string>;
  isDependent?: boolean;
  dependentId?: string;
  isReset?: boolean;
}
