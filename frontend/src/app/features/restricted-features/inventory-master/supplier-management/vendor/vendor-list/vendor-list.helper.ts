import { ChangeDetectorRef, Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import {
	IFiltersComboAutoComplete,
	IFiltersComboCheckbox,
	IFiltersComboConfig,
	IFiltersComboGroupDate,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { finalize, Observable, of } from "rxjs";

@Injectable()
export class VendorListHelper {
  constructor(
		private translocoService: TranslocoService,
		private otherSetupWrapperService: InventoryMasterOtherSetupWrapperService,
		private _cdr: ChangeDetectorRef
	) {}

	public dateFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("start_date", {}, "inventoryMasterSupplier"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				showHeaderText: true,
				showSelectionCount: true,
				headerText$: this.translocoService.selectTranslate("start_date", {}, "inventoryMasterSupplier"),
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.GROUP_DATE,
						filterConfig: {
							id: "startDate",
							labelName$: of(""),
							hasPlaceholder: true,
							placeholderName$: of(""),
							changeType: "submit",
							displayType: "radio",
							items: [
                {
                  id: "exactDate",
                  displayValue$: this.translocoService.selectTranslate("exact_date", {}, "inventoryMasterSupplier"),
                  data: {
                    label$: this.translocoService.selectTranslate("exact_date", {}, "inventoryMasterSupplier"),
                    type: "date",
                    placeholder$: this.translocoService.selectTranslate("exact_date", {}, "inventoryMasterSupplier")
                  }
                },
								{
									id: "dateRange",
									displayValue$: this.translocoService.selectTranslate("date_range", {}, "inventoryMasterSupplier"),
									data: {
										label$: this.translocoService.selectTranslate("date_range", {}, "inventoryMasterSupplier"),
										type: "date-range",
										dateRangePlaceholder: {
											startDate$: this.translocoService.selectTranslate("start_date", {}, "inventoryMasterSupplier"),
											endDate$: this.translocoService.selectTranslate("end_date", {}, "inventoryMasterSupplier")
										}
									}
								}
							]
						} as IFiltersComboGroupDate
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};

	public companyRemarkFilter: IFiltersComboConfig = {
		filterName$: this.translocoService.selectTranslate("company_remark", {}, "inventoryMasterSupplier"),
		showTabs: false,
		tabList: [
			{
				tabName$: of(""),
				headerText$: this.translocoService.selectTranslate("company_remark", {}, "inventoryMasterSupplier"),
				showHeaderText: false,
				showSelectionCount: false,
				tabFiltersConfig: [
					{
						filterType: FiltersComboEnum.AUTOCOMPLETE,
						filterConfig: {
              id: "companyRemark",
							labelName$: this.translocoService.selectTranslate("company_remark", {}, "inventoryMasterSupplier"),
							multiple: false,
							isSeacrchAble: true,
							isApiBased: true,
							isV2Apis: true,
							pageConfigV2: {
								page_no: 1,
								page_size: DEFAULT_PAGE_SIZE,
								search_in: "company_remark_name",
								is_active: 1
							},
							apiCallV2$: (pageConfig: any) => {
                pageConfig.is_active = 1;
                pageConfig.search_in = "company_remark_name";
								return this.otherSetupWrapperService
									.getCompanyRemarkAutoCompeleteOptions(pageConfig)
									.pipe(finalize(() => this._cdr.detectChanges()));
							}
						} as any as IFiltersComboAutoComplete<any>
					}
				] as Array<IFiltersComboTabFiltersConfig>
			}
		] as Array<IFiltersComboTabListConfig>
	};
}
