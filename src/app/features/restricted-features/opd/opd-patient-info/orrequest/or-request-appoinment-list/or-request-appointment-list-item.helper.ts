import { of } from "rxjs";

import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";

import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";

@Injectable()
export class OrRequestComboFilter {
	public pageFilterConfig: ICommonFilters = { q: {} };
	constructor(
		private translocoService: TranslocoService,
		private hospitalWrapperService: HospitalWrapperService,
		private opdWrapperService: OpdWrapperService,
		private pharmacyCatalogWrapperService: CorpPharmacyCatalogWrapperService
	) {}

  public pageConfig : ICommonFilters = {
    q: {
      filters: {
        status: true
      }
    }
  }

	public OrRequestLocationInfo = {
		filterName$: this.translocoService.selectTranslate("location_info", {}, "opd"),
		showTabs: false,
		tabList: [
			{
				tabName$: of("Location"),
				headerText$: this.translocoService.selectTranslate("", {}, "opd"),
				showHeaderText: true,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "hospital",
							labelName$: this.translocoService.selectTranslate("hospital", {}, "opd"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: false,
							isSeacrchAble: true,
							options: this.hospitalWrapperService.getHospitalAutoCompleteFilter(this.pageConfig)
						} as any as IFiltersComboAutoComplete<any>
					},
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "department",
							labelName$: this.translocoService.selectTranslate("department", {}, "opd"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: false,
							isSeacrchAble: true,
							options: this.opdWrapperService.getDepartmentAutoCompleteFilter()
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public OrRequestDoctorInfo = {
		filterName$: this.translocoService.selectTranslate("doctor", {}, "opd"),
		showTabs: false,
		tabList: [
			{
				tabName$: of("Doctor"),
				headerText$: this.translocoService.selectTranslate("", {}, "opd"),
				showHeaderText: true,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "doctor",
							labelName$: this.translocoService.selectTranslate("doctor", {}, "opd"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: false,
							isSeacrchAble: true,
							options: this.opdWrapperService.getDoctorAutocompleteFilters(this.pageFilterConfig)
							//dataObs$: () => this.opdWrapperService.getDoctorAutocompleteFilter()
						} as any as IFiltersComboAutoComplete<any>
					},
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
							id: "specialty",
							labelName$: this.translocoService.selectTranslate("specialty", {}, "opd"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: false,
							isSeacrchAble: true,
							options: this.hospitalWrapperService.getAllHospitalsForAutoComplete(this.pageConfig)
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public OrRequestStatusInfo = {
		filterName$: this.translocoService.selectTranslate("status", {}, "corpPharmacyCatalog"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("status", {}, "corpPharmacyCatalog"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "status",
							labelName$: this.translocoService.selectTranslate("status", {}, "corpPharmacyCatalog"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) => this.pharmacyCatalogWrapperService.getAppointmentSatus()
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
