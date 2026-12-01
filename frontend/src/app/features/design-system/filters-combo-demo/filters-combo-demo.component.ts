import { of } from "rxjs";

import { Component } from "@angular/core";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { CURRENCY_SYMBOL } from "@shared/constants/utility";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboDateRange,
	IFiltersComboExactDate,
	IFiltersComboGroupDate,
	IFiltersComboRangeSlider,
	IFiltersComboSliderToggle,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	standalone: true,
	selector: "app-filters-combo-demo",
	templateUrl: "./filters-combo-demo.component.html",
	styleUrls: ["./filters-combo-demo.component.scss"],
	imports: [BlockInfoComponent, FiltersComboComponent]
})
export class FiltersComboDemoComponent {
	public filterItems: Array<AutoCompleteOption<any>> = [
		{ value: "Normal", data: null, id: "Normal" },
		{ value: "Urgent", data: null, id: "Urgent" },
		{ value: "Emergency", data: null, id: "Emergency" }
	];

	public filterItems2: Array<AutoCompleteOption<any>> = [
		{ value: "Thailand", data: null, id: "Thailand" },
		{ value: "England", data: null, id: "England" },
		{ value: "Finland", data: null, id: "Finland" }
	];
	public activeFilter: IFiltersComboConfig = {} as any;
	public dateFilter = {
		filterName$: of("Date Filter"),
		showTabs: true,
		tabList: [
			{
				tabName$: of("Exact Date"),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: of("Exact Date"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.EXACT_DATE,
						filterConfig: {
							id: "exactDate",
							labelName$: of("Exact Date"),
							hasPlaceholder: true,
							placeholderName$: of("Exact Date")
						} as IFiltersComboExactDate
					}
				] as Array<IFiltersComboTabFiltersConfig>
			},
			{
				tabName$: of("Date Range"),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: of("Date Range"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.DATE_RANGE,
						filterConfig: {
							id: "dateRange",
							labelName$: of("Date Range"),
							hasPlaceholder: true,
							placeholderName$: of("Date Range")
						} as IFiltersComboDateRange
					}
				] as Array<IFiltersComboTabFiltersConfig>
			},
			{
				tabName$: of("Group Date"),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: of("Group Date"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "groupDate",
							labelName$: of("Group Date"),
							hasPlaceholder: true,
							placeholderName$: of("Group Date"),
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "groupExact",
									displayValue$: of("Exact Date"),
									data: {
										label$: of("Exact Date"),
										type: "date",
										placeholder$: of("Exact Date")
									}
								},
								{
									id: "groupDateRange",
									displayValue$: of("Date Range"),
									data: {
										label$: of("Date Range"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: of("Start Date"),
											endDate$: of("End Date")
										}
									}
								}
							]
						} as IFiltersComboGroupDate
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public sliderToggleFilter = {
		filterName$: of("Slide Toggle"),
		showTabs: true,
		tabList: [
			{
				tabName$: of("Toggle"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.SLIDE_TOGGLE,
						filterConfig: [
							{
								id: "smallToggle",
								sliderTitle: "Small Toggle",
								sliderTitlePosition: "after",
								sliderSize: "xs",
								isChecked: false,
								isDisabled: false
							},
							{
								id: "mediumToggle",
								sliderTitle: "Medium Toggle",
								sliderTitlePosition: "before",
								sliderSize: "sm",
								isChecked: false,
								isDisabled: false
							},
							{
								id: "largeToggle",
								sliderTitle: "Large Toggle",
								sliderTitlePosition: "before",
								sliderSize: "md",
								isChecked: false,
								isDisabled: false
							}
						] as Array<IFiltersComboSliderToggle>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public rangeFilter = {
		filterName$: of("Range Filter"),
		showTabs: true,
		tabList: [
			{
				tabName$: of("Tab 1"),
				headerText$: of("Head Text"),
				showHeaderText: true,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.RANGE_SLIDER,
						filterConfig: [
							{
								id: "rangeSlider1",
								sliderTitle: "Range Slider",
								sliderStartRange: 100,
								sliderEndRange: 1000,
								currencySymbol: CURRENCY_SYMBOL,
								hideSliderLabels: true,
								isSliderDisabled: false
							},
							{
								id: "rangeSlider2",
								sliderTitle: "Range Slider 2",
								sliderStartRange: 1,
								sliderEndRange: 100,
								currencySymbol: CURRENCY_SYMBOL,
								hideSliderLabels: true,
								isSliderDisabled: false
							}
						] as Array<IFiltersComboRangeSlider>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public checkboxFilter = {
		filterName$: of("Checkbox"),
		showTabs: true,
		tabList: [
			{
				tabName$: of("Multiple checkbox"),
				headerText$: of("Multiple checkbox"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "checkbox",
							labelName$: of("Checkbox Group"),
							isPaginatedData: false,
							isAsyncData: false,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								of([
									{ label: "Checkbox 1", value: 1, checked: true },
									{ label: "Checkbox 2", value: 2, checked: true },
									{ label: "Checkbox 3", value: 3, checked: true },
									{ label: "Checkbox 4", value: 4, checked: false },
									{ label: "Checkbox 5", value: 5, checked: false },
									{ label: "Checkbox 6", value: 6, checked: false }
								])
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			},
			{
				tabName$: of("Multiple checkbox with search"),
				headerText$: of("Checkbox with search"),
				showHeaderText: true,
				showSelectionCount: true,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "checkboxSearch",
							labelName$: of("Checkbox with search"),
							isPaginatedData: false,
							isAsyncData: false,
							showSelectionCount: true,
							multiple: true,
							isSeacrchAble: true,
							dataObs$: (pageConfig: any, search: string) =>
								of([
									{ label: "Psychotropic Substance Schedule", value: 1, checked: true },
									{ label: "Narcotic Drug Schedule", value: 2, checked: false },
									{ label: "Special Controlled Drug", value: 3, checked: false },
									{ label: "Checkbox 4", value: 4, checked: false }
								])
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
			// ... other tabs if needed ...
		] as Array<IFiltersComboTabListConfig>
	};

	public autoCompleteFilter = {
		filterName$: of("Auto Complete Filter"),
		showTabs: true,
		tabList: [
			{
				tabName$: of("Single Choice"),
				headerText$: of("Head Auto Complete"),
				showHeaderText: true,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "autoComplete_0",
							labelName$: of("Selection"),
							isPaginatedData: false,
							isAsyncData: false,
							isSeacrchAble: false,
							showSelectionCount: true,
							multiple: false,
							dataObs$: (pageConfig: any, search: string) => of(this.filterItems)
						} as IFiltersComboAutoComplete<any>
					},
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "autoComplete_1",
							labelName$: of("Searching"),
							isPaginatedData: false,
							isAsyncData: false,
							showSelectionCount: true,
							multiple: false,
							isSeacrchAble: true,
							dataObs$: (pageConfig: any, search: string) => of(this.filterItems2)
						} as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			},
			{
				tabName$: of("Category Choice"),
				headerText$: of("Head Auto Complete"),
				showHeaderText: true,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "category",
							labelName$: of("category"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: true,
							isSeacrchAble: true,
							options: this.filterItems
							//	dataObs$: (pageConfig: any, search: string) => of(this.filterItems)
						} as IFiltersComboAutoComplete<any>
					}
					//, {
					// 	filterType: FiltersComboEnum.AUTOCOMPLETE,
					// 	filterConfig: {
					// 		id: "sub_category",
					// 		labelName$: of("Sub category"),
					// 		isPaginatedData: false,
					// 		isAsyncData: false,
					// 		multiple: false,
					// 		isSeacrchAble: true,
					// 		haveChild: false,
					// 		dependOn: "category",
					// 		dataObs$: (pageConfig: any, search: string) =>
					// 			of([this.getSubCategories(this.selectedCategory.getValue(), search)])
					// 	} as IFiltersComboAutoComplete<any>
					// }
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public tabLessFilter = {
		filterName$: of("Filter 4"),
		showTabs: false,
		tabList: [
			{
				tabName$: of("Tab 1"),
				headerText$: of("Head Text"),
				showHeaderText: true,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.EXACT_DATE,
						filterConfig: {
							id: "exactDateTabLess",
							labelName$: of("Exact Date"),
							hasPlaceholder: true,
							placeholderName$: of("Exact Date")
						} as IFiltersComboExactDate
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public filtersComboList: IFiltersComboConfig[] = [
		this.dateFilter,
		this.sliderToggleFilter,
		this.rangeFilter,
		this.tabLessFilter,
		this.checkboxFilter,
		this.autoCompleteFilter
	];

	public handleFilters(event: any) {
		console.log(event);
	}
}
