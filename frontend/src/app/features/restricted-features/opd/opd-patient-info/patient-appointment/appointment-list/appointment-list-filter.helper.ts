import { EMPTY, of } from "rxjs";

import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
  IFilterComboCascade,
  IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboGroupDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { setValuetoObject } from "@shared/functions";

@Injectable()
export class AppointmentListFilterHelper {

  public facilityResourceType: number;
	public stationType: number;

	constructor(
    private translocoService: TranslocoService, 
    private sharedWrapperService: SharedWrapperService,
    private hospitalWrapperService: HospitalWrapperService,
		private opdWrapperService: OpdWrapperService,
    ) {}

    public pageConfig : ICommonFilters = {
      q: {
        filters: {
          status: true
        }
      }
    }


	public typeFilter = {
		filterName$: this.translocoService.selectTranslate("appointment_type", {}, "opd"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("appointment_type", {}, "opd"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "apt_id_type",
							labelName$: this.translocoService.selectTranslate("appointment_type", {}, "opd"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,

							dataObs$: (pageConfig: any, search: string) => {
								pageConfig.enum_type = EnumTypesApiEnum.APPOINTMENT_TYPE;
								return this.sharedWrapperService.getDentalTreatmentType(pageConfig);
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

  public statusFilter = {
    filterName$: this.translocoService.selectTranslate("appointment_status", {}, "opd"),
    showTabs: false,
    tabList: [
      {
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("appointment_status", {}, "opd"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							id: "appointment_status",
							labelName$: this.translocoService.selectTranslate("appointment_status", {}, "opd"),
							isPaginatedData: true,
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) => {
								pageConfig.enum_type = EnumTypesApiEnum.APPOINTMENT_STATUS;
								return this.sharedWrapperService.getDentalTreatmentType(pageConfig);
							}
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
    ]as Array<IFiltersComboTabListConfig>
  }

  public hospitalDepartment = {
		filterName$: this.translocoService.selectTranslate("hospital__department", {}, "opd"),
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
							id: "hospital_name",
							labelName$: this.translocoService.selectTranslate("hospital_clinic", {}, "opd"),
							isPaginatedData: false,
							isAsyncData: false,
							multiple: false,
							isSeacrchAble: true,
							options: this.hospitalWrapperService.getHospitalAutoCompleteFilter(this.pageConfig)
						} as any as IFiltersComboAutoComplete<any>
					},
					{
						filterType: FiltersComboEnum.CASCADE_SELECT,
						filterConfig: {
              id:"department_name",
              isDependent: true,
              dependentId: "hospital_name",
              parentId: "department_name",
              childId: "station_name",
              parentApi: (pageConfig: ICommonFilters | any, search: string) =>{
                if(!pageConfig.hospital_name) return EMPTY;
                
                setValuetoObject(pageConfig, "q.filters.parentMsoIdUlids", [pageConfig.hospital_name]);

                delete pageConfig.hospital_name;

                return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig)
              },
              parentFilters: {
                page: 1,
                q: {
                  selectedIdOnTop: [],
                  filters: {},
                  searches: {}
                }
              },
              childFilters: {
                page: 1,
                q: {
                  selectedIdOnTop: [],
                  filters: {},
                  searches: {}
                }
              },
              isV2ApiCall:false,
              childApi: (pageConfig: ICommonFilters | any, search: string) => {
                pageConfig.q.selectedIdOnTop = [];
                pageConfig.q.filters = {
                  departmentIdUlids: [pageConfig.parent_id],
                  facilityResourceType: this.facilityResourceType,
                  stationType: this.stationType,
                };
               delete pageConfig.q.filters.parent_id;
                return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
              },
              tittle$: this.translocoService.selectTranslate("department_station", {}, "opd"),
            } as unknown as  IFilterComboCascade
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};


}


