import { of } from "rxjs";

import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFiltersComboCheckbox,
	IFiltersComboGroupDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Injectable()
export class FilterComboHelper {
	public organizationId: string;

	constructor(
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private staffWrapperService: StaffWrapperService
	) {}

	public createDateFilter = {
		filterName$: this.translocoService.selectTranslate("create_date", {}, "opd"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: this.translocoService.selectTranslate("filter_date", {}, "opd"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "filter_date",
							changeType: "submit",
							displayType: "radio",
							items: [
								{
									id: "allDate",
									displayValue$: this.translocoService.selectTranslate("all", {}, "opd"),
									data: {}
								},
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "opd"),
									data: {
										label$: this.translocoService.selectTranslate("select_date_range", {}, "opd"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "opd"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "opd")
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

	public recordTypeFilter = {
		filterName$: this.translocoService.selectTranslate("record_type", {}, "opd"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("record_type", {}, "opd"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "record_type",
							labelName$: this.translocoService.selectTranslate("record_type", {}, "opd"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) => {
								pageConfig.enum_type = EnumTypesApiEnum.MEDICAL_RECORD;
								return this.opdWrapperService.getRecordTypeFilter(pageConfig);
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public uploadedByFilter = {
		filterName$: this.translocoService.selectTranslate("uploaded_by", {}, "opd"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("uploaded_by", {}, "opd"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							labelName$: this.translocoService.selectTranslate("uploaded_by", {}, "opd"),
							isPaginatedData: true,
							id: "uploaded_by",
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: ICommonFilters, search: string) =>
								this.opdWrapperService.getUploadedStaffFilter(pageConfig)
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
