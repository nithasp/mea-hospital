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
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

@Injectable()
export class DentalTreamentFilterComboHelper {
	constructor(private translocoService: TranslocoService, private sharedWrapperService: SharedWrapperService) {}

	public DateFilter = {
		filterName$: this.translocoService.selectTranslate("start_date", {}, "opd"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				showHeaderText: true,
				showSelectionCount: false,
				headerText$: this.translocoService.selectTranslate("start_date", {}, "opd"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "start_date",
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

	public statusFilter = {
		filterName$: this.translocoService.selectTranslate("status", {}, "opd"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("status", {}, "opd"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "status",
							labelName$: this.translocoService.selectTranslate("status", {}, "opd"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) => {
								pageConfig.enum_type = EnumTypesApiEnum.DENTAL_TREATMENT_STATUS;
								return this.sharedWrapperService.getDentalTreatmentType(pageConfig);
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
