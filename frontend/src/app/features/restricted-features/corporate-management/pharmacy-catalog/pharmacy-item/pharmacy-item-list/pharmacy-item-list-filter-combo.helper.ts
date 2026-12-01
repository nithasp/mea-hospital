import { catchError, of, Subscription, switchMap, tap } from "rxjs";

import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { CURRENCY_SYMBOL } from "@shared/constants/utility";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboGroupDate,
	IFiltersComboRangeSlider,
	IFiltersComboSliderToggle,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";

import { HelperSelectionService } from "./helper-selection.service";

@Injectable()
export class FilterComboHelper {
	private subscription: Subscription;
	constructor(
		private translocoService: TranslocoService,
		private pharmacyCatalogWrapperService: CorpPharmacyCatalogWrapperService,
		private HelperSelectionService: HelperSelectionService
	) {}

	public dateTypeFilter = {
		filterName$: this.translocoService.selectTranslate("filter_date_type", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("start_date", {}, "corpPharmacyCatalog"),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: this.translocoService.selectTranslate("start_date", {}, "corpPharmacyCatalog"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "startDate",
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "exactDate",
									displayValue$: this.translocoService.selectTranslate("exact_date", {}, "corpPharmacyCatalog"),
									data: {
										label$: this.translocoService.selectTranslate("exact_date", {}, "corpPharmacyCatalog"),
										type: "date",
										placeholder$: this.translocoService.selectTranslate("exact_date", {}, "corpPharmacyCatalog")
									}
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "corpPharmacyCatalog"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "corpPharmacyCatalog"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "corpPharmacyCatalog"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "corpPharmacyCatalog")
										}
									}
								}
							]
						} as IFiltersComboGroupDate
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		]
	};

	public checkboxFilter = {
		filterName$: this.translocoService.selectTranslate("dosage_form", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("dosage_form", {}, "corpPharmacyCatalog"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "dosage_form",
							labelName$: this.translocoService.selectTranslate("dosage_form", {}, "corpPharmacyCatalog"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								this.pharmacyCatalogWrapperService.getDosageFormForFilter(pageConfig)
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public strengthUnit = {
		filterName$: this.translocoService.selectTranslate("strength_uint", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("strength_uint", {}, "corpPharmacyCatalog"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							labelName$: this.translocoService.selectTranslate("strength_uint", {}, "corpPharmacyCatalog"),
							isPaginatedData: true,
							id: "strength_unit",
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								this.pharmacyCatalogWrapperService.getStrengthUnitFormForFilter(pageConfig)
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public dispensingUnit = {
		filterName$: this.translocoService.selectTranslate("dispensing_unit", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				headerText$: this.translocoService.selectTranslate("dispensing_unit", {}, "corpPharmacyCatalog"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							labelName$: this.translocoService.selectTranslate("dispensing_unit", {}, "corpPharmacyCatalog"),
							isPaginatedData: true,
							id: "dispensing_unit",
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								this.pharmacyCatalogWrapperService.getDispensingUnitFormForFilter(pageConfig)
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public drugControl = {
		filterName$: this.translocoService.selectTranslate("filter_drug_control", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("filter_drug_control", {}, "corpPharmacyCatalog"),
				headerText$: this.translocoService.selectTranslate("filter_drug_control", {}, "corpPharmacyCatalog"),
				showHeaderText: true,
				showSelectionCount: true,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.SLIDE_TOGGLE,
						filterConfig: [
							{
								id: "permission_control",
								sliderTitle: this.translocoService.translate("permission_control", {}, "corpPharmacyCatalog"),
								sliderTitlePosition: "before",
								sliderSize: "sm",
								isChecked: false,
								isDisabled: false
							},
							{
								id: "due",
								sliderTitle: this.translocoService.translate("due", {}, "corpPharmacyCatalog"),
								sliderTitlePosition: "before",
								sliderSize: "sm",
								isChecked: false,
								isDisabled: false
							},
							{
								id: "had",
								sliderTitle: this.translocoService.translate("had", {}, "corpPharmacyCatalog"),
								sliderTitlePosition: "before",
								sliderSize: "sm",
								isChecked: false,
								isDisabled: false
							}
						] as Array<IFiltersComboSliderToggle>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public medicalCondition = {
		filterName$: this.translocoService.selectTranslate("filter_medical_condition", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("filter_medical_condition", {}, "corpPharmacyCatalog"),
				headerText$: this.translocoService.selectTranslate("filter_medical_condition", {}, "corpPharmacyCatalog"),
				showHeaderText: true,
				showSelectionCount: true,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.SLIDE_TOGGLE,
						filterConfig: [
							{
								id: "child",
								sliderTitle: this.translocoService.translate("child", {}, "corpPharmacyCatalog"),
								sliderTitlePosition: "before",
								sliderSize: "sm",
								isChecked: false,
								isDisabled: false
							},
							{
								id: "sex",
								sliderTitle: this.translocoService.translate("sex", {}, "corpPharmacyCatalog"),
								sliderTitlePosition: "before",
								sliderSize: "sm",
								isChecked: false,
								isDisabled: false
							},
							{
								id: "pregnancy_and_lactation",
								sliderTitle: this.translocoService.translate("pregnancy_and_lactation", {}, "corpPharmacyCatalog"),
								sliderTitlePosition: "before",
								sliderSize: "sm",
								isChecked: false,
								isDisabled: false
							},
							{
								id: "g6pd",
								sliderTitle: this.translocoService.translate("g6pd", {}, "corpPharmacyCatalog"),
								sliderTitlePosition: "before",
								sliderSize: "sm",
								isChecked: false,
								isDisabled: false
							}
						] as Array<IFiltersComboSliderToggle>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public priceSlider = {
		filterName$: this.translocoService.selectTranslate("filter_price", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("filter_price", {}, "corpPharmacyCatalog"),
				headerText$: this.translocoService.selectTranslate("filter_price", {}, "corpPharmacyCatalog"),
				showHeaderText: true,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.RANGE_SLIDER,
						filterConfig: [
							{
								id: "cost_price",
								sliderTitle: this.translocoService.translate("cost_price", {}, "corpPharmacyCatalog"),
								sliderStartRange: 0,
								sliderEndRange: 10000,
								currencySymbol: CURRENCY_SYMBOL,
								hideSliderLabels: true,
								isSliderDisabled: false
							},
							{
								id: "standard_price",
								sliderTitle: this.translocoService.translate("standard_price", {}, "corpPharmacyCatalog"),
								sliderStartRange: 0,
								sliderEndRange: 10000,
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

	public drungGroupFormulary = {
		filterName$: this.translocoService.selectTranslate("drug_formulary", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: of("Drug Formulary"),
				headerText$: this.translocoService.selectTranslate("drug_formulary", {}, "corpPharmacyCatalog"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "drug_formulary",
							labelName$: this.translocoService.selectTranslate("drug_formulary", {}, "corpPharmacyCatalog"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							isSeacrchAble: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								this.pharmacyCatalogWrapperService.getAuoCompleteDrugFormulatorType(pageConfig)
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public drungGroupControl = {
		filterName$: this.translocoService.selectTranslate("drug_control_types", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("drug_control_types", {}, "corpPharmacyCatalog"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "drug_control_type_ids",
							labelName$: this.translocoService.selectTranslate("drug_control_types", {}, "corpPharmacyCatalog"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							isSeacrchAble: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								this.pharmacyCatalogWrapperService.getAuoCompleteDrugControl(pageConfig)
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public drungGroupOthers = {
		filterName$: this.translocoService.selectTranslate("drug_others", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: of("Others"),
				headerText$: this.translocoService.selectTranslate("drug_others", {}, "corpPharmacyCatalog"),
				showHeaderText: true,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "category_ids",
							labelName$: this.translocoService.selectTranslate("drug_category", {}, "corpPharmacyCatalog"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: false,
							isSeacrchAble: true,
							options: this.pharmacyCatalogWrapperService.getCategoryForAutoCompleteFilter({
                search_in: "category_name",
		            module: "pharmacy",
                is_active: 1
              })
						} as any as IFiltersComboAutoComplete<any>
					},
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "sub_category_ids",
							labelName$: this.translocoService.selectTranslate("drug_sub_category", {}, "corpPharmacyCatalog"),
							isPaginatedData: false,
							isAsyncData: true,
							multiple: true,
              isDependent: true,
              dependentId: "category_ids",
							isSeacrchAble: false,
							dataObs$: (pageConfig: any, search: string) => this.pharmacyCatalogWrapperService.getAuoCompleteSubCategory(pageConfig.category_ids)
						} as any as IFiltersComboAutoComplete<any>
					},

					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "drug_family_ids",
							labelName$: this.translocoService.selectTranslate("drug_family", {}, "corpPharmacyCatalog"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: true,
							isSeacrchAble: true,
							options: this.pharmacyCatalogWrapperService.getDrungFamForAutoCompleteFilter()
							// dataObs$: (pageConfig: any, search: string) =>
							// 	this.pharmacyCatalogWrapperService.getDrugFamilyForAutoComplete(pageConfig)
						} as any as IFiltersComboAutoComplete<any>
					},
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "drug_type_ids",
							labelName$: this.translocoService.selectTranslate("drug_type", {}, "corpPharmacyCatalog"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: true,
							isSeacrchAble: true,
							options: this.pharmacyCatalogWrapperService.getDrungTypeForAutoCompleteFilter()
							// dataObs$: (pageConfig: any, search: string) =>
							// 	this.pharmacyCatalogWrapperService.getDrugTypeForAutoComplete(pageConfig)
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
