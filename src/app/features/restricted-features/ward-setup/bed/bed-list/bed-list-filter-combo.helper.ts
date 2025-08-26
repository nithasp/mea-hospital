import { EMPTY, of } from "rxjs";

import { Injectable } from "@angular/core";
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
import { IWardFilters } from "@shared/models/interfaces/http/IWardSetupWard";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { IMultipleCheckboxFilterconfig } from "@shared/models/interfaces/computed/IFilter";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";

@Injectable()
export class BedFilterComboHelper {

  public bedList:any

	constructor(
		private translocoService: TranslocoService,
        private hospitalWrapperService: HospitalWrapperService,
		private opdWrapperService: OpdWrapperService,
		private wardSetupWrapperService: WardSetupWrapperService,
		private sharedWrapperService: SharedWrapperService
	) {}

  public  defaultFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 100,
	};


  public pageConfig: ICustomFilters = {
    q : {
      filters: {
        status: true
      }
    }
  }

  public async populateBedList():Promise<any> {
    const hospitalOptions = await this.hospitalWrapperService.getHospitalForOption(this.pageConfig);

    this.bedList = {
      filterName$: this.translocoService.selectTranslate("hospital_department", {}, "wardSetup"),
      showTabs: false,
      tabList: [
        {
          showHeaderText: false,
          showSelectionCount: false,
          tabFiltersConfig: [
            {
              filterType: FiltersComboEnum.AUTOCOMPLETE,
              filterConfig: {
                id: "hospital",
                labelName$: this.translocoService.selectTranslate("hospital", {}, "wardSetup"),
                isPaginatedData: false,
                isAsyncData: false,
                multiple: false,
                isSeacrchAble: true,
                options: hospitalOptions,
              } as any as IFiltersComboAutoComplete<any>
            },
            {
              filterType: FiltersComboEnum.AUTOCOMPLETE,
              filterConfig: {
                id: "department",
                labelName$: this.translocoService.selectTranslate("department", {}, "wardSetup"),
                isPaginatedData: false,
                isAsyncData: true,
                multiple: false,
                isDependent: true,
                dependentId: "hospital",
                isSearchable: false,
                showSelectionCount: true,
                dataObs$: (pageConfig: any, search: string) => {
                  if(!pageConfig.hospital){
                    return EMPTY
                  }
                  pageConfig.parentMsoIdUlid = pageConfig.hospital
                  delete pageConfig.hospital;
                  return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig)
                },
              } as any as IFiltersComboAutoComplete<any>
            },
            {
              filterType: FiltersComboEnum.AUTOCOMPLETE,
              filterConfig: {
                id: "ward",
                labelName$: this.translocoService.selectTranslate("ward", {}, "wardSetup"),
                // isPaginatedData: false,
                isAsyncData: true,
                multiple: false,
                isDependent: true,
                dependentId: "department",
                isSearchable: true,
                showSelectionCount: true,
                isV2ApiCall: true,
                dataObs$: (pageConfig: any, search: string) => {
                  if(!pageConfig.department){
                    return EMPTY
                  }
                  pageConfig.page_no = 1;
                  pageConfig.page_size = 100; //TODO
                  pageConfig.department_uuid = pageConfig.department
                  delete pageConfig.department;								
                  return this.wardSetupWrapperService.getAllWardForAutoComplete(pageConfig)
                },
              } as any as IFiltersComboAutoComplete<any>
            },
          ] as Array<IFiltersComboTabFiltersConfig>
        }
      ] as Array<IFiltersComboTabListConfig>
    };

  }
	 


	public roomType = {
		filterName$: this.translocoService.selectTranslate("room_type", {}, "wardSetup"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("room_type", {}, "wardSetup"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_CHECKBOX,
						filterConfig: {
							labelName$: this.translocoService.selectTranslate("room_type", {}, "wardSetup"),
							isPaginatedData: true,
							id: "room_type",
							isAsyncData: true,
							showSelectionCount: true,
							multiple: true,
							dataObs$: (pageConfig: any, search: string) =>{
								return this.sharedWrapperService.getRoomTypeComboFilter({
                  is_active: 1
                })
              }
						} as IFiltersComboCheckbox<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
