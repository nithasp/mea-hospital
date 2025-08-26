import { ChangeDetectorRef, Injectable } from "@angular/core";
import { EMPTY, finalize, of } from "rxjs";
import { TranslocoService } from "@jsverse/transloco";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import {
  IFiltersComboAutoComplete,
  IFiltersComboTabFiltersConfig,
  IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { setValuetoObject } from "@shared/functions";

@Injectable()
export class StationFilterComboHelper {
  public hospitalDepartList: any;
  public nurseStationId: any;

  constructor(
    private translocoService: TranslocoService,
    private hospitalWrapperService: HospitalWrapperService,
    private opdWrapperService: OpdWrapperService,
    private masterDataService: MasterDataService,
    private cdr: ChangeDetectorRef
  ) {
  }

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

  public  populateHospitalDepartment() {
   return {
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
                id: "parentMsoIdUlid",
                labelName$: this.translocoService.selectTranslate("hospital", {}, "scheduleMaster"),
                isPaginatedData: true,
                isAsyncData: false,
                multiple: false,
                isApiBased: true,
                apiCall: true,
                isSearchable: true,
                apiCall$ :(pageConfig:any)=>{
                  pageConfig.q.filters = {
                    status: true
                  }
                  return this.hospitalWrapperService.getAllHospitalsForAutoCompleteDropdown(pageConfig).pipe(finalize(() => this.cdr.detectChanges()));
                }
              } as IFiltersComboAutoComplete<any>
            },
            {
              filterType: FiltersComboEnum.AUTOCOMPLETE,
              filterConfig: {
                id: "department",
                labelName$: this.translocoService.selectTranslate("department", {}, "scheduleMaster"),
                isPaginatedData: true,
                isAsyncData: false,
                multiple: false,
                isDependent: true,
                dependentId: "parentMsoIdUlid",
                options: [],
                isSearchable: false,
                isApiBased: true,
                apiCall: true,
                showSelectionCount: true,
                apiCall$: (pageConfig: any, search: string) => {
                  if(!pageConfig?.q?.filters?.parentMsoIdUlid) return EMPTY;
									setValuetoObject(pageConfig, "q.searches", { ...pageConfig?.q?.searches, department: search });
                  return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig).pipe(finalize(() => this.cdr.detectChanges()));
                },
              } as IFiltersComboAutoComplete<any>
            },
            {
              filterType: FiltersComboEnum.AUTOCOMPLETE,
              filterConfig: {
                id: "station",
                labelName$: this.translocoService.selectTranslate("station", {}, "scheduleMaster"),
                isPaginatedData: true,
                isAsyncData: false,
                multiple: false,
                isDependent: true,
                dependentId: "department",
                isSearchable: false,
                showSelectionCount: true,
                apiCall: true,
                isApiBased: true,
                options: [],
                apiCall$: (pageConfig: any, search: string) => {
                  if(!pageConfig?.q?.filters?.department) return EMPTY;
                  setValuetoObject(pageConfig, "q.filters.facilityResourceType", this.nurseStationId as number);
                  setValuetoObject(pageConfig, "q.searches", { ...pageConfig?.q?.searches, title: search });
                  return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig).pipe(finalize(() => this.cdr.detectChanges()));
                },
              } as any as IFiltersComboAutoComplete<any>
            },
          ] as Array<IFiltersComboTabFiltersConfig>
        },
      ] as Array<IFiltersComboTabListConfig>
    };
  }
}
