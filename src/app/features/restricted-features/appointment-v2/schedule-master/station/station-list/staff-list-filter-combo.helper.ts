import { Injectable } from "@angular/core";
import { EMPTY, forkJoin, Observable, of } from "rxjs";
import { TranslocoService } from "@jsverse/transloco";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
  IFiltersComboAutoComplete,
  IFiltersComboCheckbox,
  IFiltersComboTabFiltersConfig,
  IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { set } from "lodash";

@Injectable()
export class StaffFilterComboHelper {
  public hospitalDepartList: any;
  public nurseStationId: any;

  constructor(
    private translocoService: TranslocoService,
    private sharedWrapperService: SharedWrapperService,
    private hospitalWrapperService: HospitalWrapperService,
    private opdWrapperService: OpdWrapperService,
    private masterDataService: MasterDataService,
  ) {
  }

  public departmentFilter: ICommonFiltersV2 | any = {
    page_no: 1,
    page_size: 100,
  };

  async fetchNurseStationId(): Promise<void> {
    try {
      const res = await this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES).toPromise();
      const nurseStation = res?.items.find(value => value.label === FacilityResourceTypesEnum.NURSE_STATION);
      if (nurseStation) {
        this.nurseStationId = nurseStation.idInt;
      } else {
        throw new Error('Nurse station not found in master data');
      }
    } catch (error) {
      console.error('Error fetching nurse station ID:', error);
    }
  }

  public async populateHospitalDepartment(): Promise<void> {
    const hospitalOptions = await this.hospitalWrapperService.getHospitalForOption();

    this.hospitalDepartList = {
      filterName$: this.translocoService.selectTranslate("hospital_department", {}, "scheduleMaster"),
      showTabs: false,
      tabList: [
        {
          tabName$: of(""),
          headerText$: this.translocoService.selectTranslate("hospital_department", {}, "scheduleMaster"),
          showHeaderText: false,
          showSelectionCount: false,
          tabFiltersConfig: [
            {
              filterType: FiltersComboEnum.AUTOCOMPLETE,
              filterConfig: {
                id: "hospital",
                labelName$: this.translocoService.selectTranslate("hospital", {}, "scheduleMaster"),
                isPaginatedData: false,
                isAsyncData: false,
                multiple: false,
                isSearchable: true,
                options: hospitalOptions,
              } as IFiltersComboAutoComplete<any>
            },
            {
              filterType: FiltersComboEnum.AUTOCOMPLETE,
              filterConfig: {
                id: "department",
                labelName$: this.translocoService.selectTranslate("department", {}, "scheduleMaster"),
                isPaginatedData: false,
                isAsyncData: true,
                multiple: false,
                isDependent: true,
                dependentId: "hospital",
                options: [],
                isSearchable: false,
                showSelectionCount: true,
                dataObs$: (pageConfig: any, search: string) => {
                  if (!pageConfig.hospital) {
                    return EMPTY;
                  }
                  set(pageConfig, "q.filters", { ...pageConfig?.q?.filters, parentMsoIdUlid: pageConfig.hospital, department: search });
									set(pageConfig, "q.searches", { ...pageConfig?.q?.searches, department: search });
                  delete pageConfig.hospital;
                  return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
                },
              } as IFiltersComboAutoComplete<any>
            },
            {
              filterType: FiltersComboEnum.AUTOCOMPLETE,
              filterConfig: {
                id: "station",
                labelName$: this.translocoService.selectTranslate("station", {}, "scheduleMaster"),
                // isPaginatedData: false,
                isAsyncData: true,
                multiple: false,
                isDependent: true,
                dependentId: "department",
                isSearchable: true,
                showSelectionCount: true,
                isV2ApiCall: true,
                options: [],
                dataObs$: (pageConfig: any, search: string) => {
                  if(!pageConfig.department){
                    return EMPTY
                  }
                  pageConfig = {
                    q: {
                      filters: {
                        facilityResourceType: this.nurseStationId as number
                      },
                      searches: {},
                    },
                    page: 1
                  };
                  if(!pageConfig.q.pageSize){
                    pageConfig.q.pageSize = DEFAULT_PAGE_SIZE;
                  }

                  pageConfig.q.searches.deptIdUlid = pageConfig.department;
                  delete pageConfig.department;
                  return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig)
                },
              } as any as IFiltersComboAutoComplete<any>
            },
          ] as Array<IFiltersComboTabFiltersConfig>
        },
      ] as Array<IFiltersComboTabListConfig>
    };
  }

  public scheduleStatus = {
    filterName$: this.translocoService.selectTranslate("schedule_status", {}, "scheduleMaster"),
    showTabs: false,
    tabList: [
      {
        tabName$: of(""),
        headerText$: this.translocoService.selectTranslate("schedule_status", {}, "scheduleMaster"),
        showHeaderText: false,
        showSelectionCount: false,
        tabFiltersConfig: [
          {
            filterType: FiltersComboEnum.GROUP_CHECKBOX,
            filterConfig: {
              labelName$: this.translocoService.selectTranslate("schedule_status", {}, "scheduleMaster"),
              isPaginatedData: true,
              id: "schedule_status",
              isAsyncData: true,
              showSelectionCount: true,
              multiple: true,
              dataObs$: (): Observable<any> => {
                return this.sharedWrapperService.getEnumTypeComboFilter({ "enum_type": EnumTypesApiEnum.SCHEDULE_STATUS });
              }
            } as IFiltersComboCheckbox<any>
          }
        ] as Array<IFiltersComboTabFiltersConfig>
      }
    ] as Array<IFiltersComboTabListConfig>
  };

  public resourceStatus = {
    filterName$: this.translocoService.selectTranslate("resource_status", {}, "scheduleMaster"),
    showTabs: false,
    tabList: [
      {
        tabName$: of(""),
        headerText$: this.translocoService.selectTranslate("resource_status", {}, "scheduleMaster"),
        showHeaderText: false,
        showSelectionCount: false,
        tabFiltersConfig: [
          {
            filterType: FiltersComboEnum.GROUP_CHECKBOX,
            filterConfig: {
              labelName$: this.translocoService.selectTranslate("resource_status", {}, "scheduleMaster"),
              isPaginatedData: true,
              id: "resource_status",
              isAsyncData: true,
              showSelectionCount: true,
              multiple: true,
              dataObs$: (): Observable<any> => {
                return this.sharedWrapperService.getEnumTypeComboFilter({ "enum_type": EnumTypesApiEnum.RESOURCE_STATUS });
              }
            } as IFiltersComboCheckbox<any>
          }
        ] as Array<IFiltersComboTabFiltersConfig>
      }
    ] as Array<IFiltersComboTabListConfig>
  };
}
