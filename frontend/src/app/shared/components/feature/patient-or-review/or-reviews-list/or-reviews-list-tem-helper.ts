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
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";

import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";

@Injectable()
export class OrReviewComboFilter {
	public pageFilterConfig: ICommonFilters = { q: {} };
	constructor(
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private orPatientListWrapperService: ORPatientListWrapperService
	) {}

	public dateTypeFilter = {
		filterName$: this.translocoService.selectTranslate("filter_date_type", {}, "operation"),
		showTabs: false,
		tabList: [
			{
				tabName$: this.translocoService.selectTranslate("start_date", {}, "operation"),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: this.translocoService.selectTranslate("", {}, "operation"),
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
									displayValue$: this.translocoService.selectTranslate("exact_date", {}, "operation"),
									data: {
										label$: this.translocoService.selectTranslate("exact_date", {}, "operation"),
										type: "date",
										placeholder$: this.translocoService.selectTranslate("exact_date", {}, "operation")
									}
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "operation"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "operation"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "operation"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "operation")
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

	public OrReviewTypeFilter = {
		filterName$: this.translocoService.selectTranslate("request_type", {}, "operation"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("", {}, "operation"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "or_request_apt_type",
							labelName$: this.translocoService.selectTranslate("or_request_type", {}, "operation"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: false,

							// options: this.opdWrapperService.getDoctorAutocompleteFilters(this.pageFilterConfig)
							dataObs$: () =>
								this.orPatientListWrapperService.getOrRequestAptType({
									enum_type: EnumTypesApiEnum.OR_REQUEST_APT_TYPE
								})
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public OrReviewStatusFilter = {
		filterName$: this.translocoService.selectTranslate("or_request_status", {}, "operation"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("", {}, "operation"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "or_request_status",
							labelName$: this.translocoService.selectTranslate("request_status", {}, "corpPharmacyCatalog"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: false,
							// options: this.opdWrapperService.getDoctorAutocompleteFilters(this.pageFilterConfig)
							dataObs$: () => this.orPatientListWrapperService.getORRequestSatus()
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
	public OrReviewSeverityFilter = {
		filterName$: this.translocoService.selectTranslate("severity", {}, "operation"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("", {}, "operation"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "priority_status",
							labelName$: this.translocoService.selectTranslate("severity", {}, "operation"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: false,

							// options: this.opdWrapperService.getDoctorAutocompleteFilters(this.pageFilterConfig)
							dataObs$: () =>
								this.orPatientListWrapperService.getOrRequestPriorityType({
									enum_type: EnumTypesApiEnum.OR_PRIORITY_TYPE
								})
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public OrReviewAptStatusFilter = {
		filterName$: this.translocoService.selectTranslate("or_apt_status", {}, "operation"),
		showTabs: false,
		tabList: [
			{
				tabName$: of("Apt Status"),
				headerText$: this.translocoService.selectTranslate("", {}, "operation"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "or_apt_status",
							labelName$: this.translocoService.selectTranslate("apt_status", {}, "operation"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: false,
							dataObs$: () => this.orPatientListWrapperService.getORAptSatus()
							// options: this.opdWrapperService.getDoctorAutocompleteFilters(this.pageFilterConfig)
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
