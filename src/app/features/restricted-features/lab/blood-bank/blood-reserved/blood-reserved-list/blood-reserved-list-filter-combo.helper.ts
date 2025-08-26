import { of } from "rxjs";

import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
	IFiltersComboCheckbox,
	IFiltersComboGroupDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { LabBloodStockWrapperService } from "@shared/services/local-services/wrapper/lab-blood-stock-wrapper.service";

@Injectable()
export class FilterComboHelper {
	constructor(
		private translocoService: TranslocoService,
		private labBloodStockWrapperService: LabBloodStockWrapperService
	) {}

	public collectedDateFilter = {
		filterName$: this.translocoService.selectTranslate("collected_date", {}, "labBloodBank"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "collectedDate",
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "exactDate",
									displayValue$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank"),
									data: {
										label$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank"),
										type: "date",
										placeholder$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank")
									}
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "labBloodBank"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "labBloodBank"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "labBloodBank")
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

	public expiredDateFilter = {
		filterName$: this.translocoService.selectTranslate("expired_date", {}, "labBloodBank"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "expiredDate",
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "exactDate",
									displayValue$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank"),
									data: {
										label$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank"),
										type: "date",
										placeholder$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank")
									}
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "labBloodBank"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "labBloodBank"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "labBloodBank")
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

	public reservedDateFilter = {
		filterName$: this.translocoService.selectTranslate("reserved_date", {}, "labBloodBank"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "reservedDate",
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "exactDate",
									displayValue$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank"),
									data: {
										label$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank"),
										type: "date",
										placeholder$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank")
									}
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "labBloodBank"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "labBloodBank"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "labBloodBank")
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

	public transfusionDateFilter = {
		filterName$: this.translocoService.selectTranslate("transfusion_date", {}, "labBloodBank"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "transfusionDate",
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "exactDate",
									displayValue$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank"),
									data: {
										label$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank"),
										type: "date",
										placeholder$: this.translocoService.selectTranslate("exact_date", {}, "labBloodBank")
									}
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "labBloodBank"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "labBloodBank"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("filter_date", {}, "labBloodBank"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "labBloodBank")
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

	public bagTypeFilter = {
		filterName$: this.translocoService.selectTranslate("bag_type", {}, "labBloodBank"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("bag_type", {}, "labBloodBank"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "bag_type",
							labelName$: this.translocoService.selectTranslate("bag_type", {}, "labBloodBank"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								this.labBloodStockWrapperService.getBloodBankEnumFilters({ enum_type: EnumTypesApiEnum.BLOOD_BAG_TYPE })
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public bloodGroupFilter = {
		filterName$: this.translocoService.selectTranslate("blood_group", {}, "labBloodBank"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("blood_group", {}, "labBloodBank"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							labelName$: this.translocoService.selectTranslate("blood_group", {}, "labBloodBank"),
							isPaginatedData: true,
							id: "blood_group",
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								this.labBloodStockWrapperService.getBloodBankEnumFilters({ enum_type: EnumTypesApiEnum.BLOOD_GROUP })
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public rhFilter = {
		filterName$: this.translocoService.selectTranslate("blood_rh", {}, "labBloodBank"),
		showTabs: false,
		tabList: [
			{
				headerText$: this.translocoService.selectTranslate("bag_type", {}, "labBloodBank"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							labelName$: this.translocoService.selectTranslate("bag_type", {}, "labBloodBank"),
							isPaginatedData: true,
							id: "blood_group_rh",
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								this.labBloodStockWrapperService.getBloodBankEnumFilters({ enum_type: EnumTypesApiEnum.BLOOD_GROUP_RH })
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public statusFilter = {
		filterName$: this.translocoService.selectTranslate("status", {}, "labBloodBank"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("status", {}, "labBloodBank"),
				headerText$: this.translocoService.selectTranslate("status", {}, "labBloodBank"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "status",
							labelName$: of("Checkbox Group"),
							isPaginatedData: false,
							isAsyncData: false,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>
								of([{ label: "Disposed", value: "Disposed", checked: false }])
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
