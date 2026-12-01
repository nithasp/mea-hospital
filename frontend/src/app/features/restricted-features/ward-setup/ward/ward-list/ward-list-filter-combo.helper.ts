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
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";

@Injectable()
export class WardFilterComboHelper {
  public wardList:any
	constructor(
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
        private hospitalWrapperService: HospitalWrapperService,
		private opdWrapperService: OpdWrapperService,
	) {}

  public departmentFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 100,
	};

  public async populateWardList():Promise<any> {
    const hospitalOptions = await this.hospitalWrapperService.getHospitalForOption();

    this.wardList = {
      filterName$: this.translocoService.selectTranslate("hospital_department", {}, "wardSetup"),
      showTabs: false,
      tabList: [
        {
          tabName$: of(""),
          headerText$: this.translocoService.selectTranslate("hospital_department", {}, "wardSetup"),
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
							dataObs$: () =>{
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
