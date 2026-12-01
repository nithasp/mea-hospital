import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { getCurrentDepartment, getCurrentNursingStation, isNullOrUndefined } from '@shared/functions';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { InventoryMasterStockOverviewViewModel } from '@shared/models/view/inventory-master-stock-overview.view';
import { InventoryHeaderStockStateService } from '@shared/services/local-services/state/inventory-header-stock-state.service';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';

@Component({
  selector: 'app-stock-transaction',
  templateUrl: './stock-transaction.component.html',
  styleUrl: './stock-transaction.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryStockTransaction" }]
})
export class StockTransactionComponent {

  public departmentUuid: string = getCurrentDepartment();
  public stationUuid: string = getCurrentNursingStation();
	public selectedStockInfo: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();

  constructor(
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
    protected router: Router,
		private headerStockStateService: InventoryHeaderStockStateService,
  ){

  }

  public stockOverviewListApi = (filters: ICommonFiltersV2 | any) => {
    if(isNullOrUndefined(filters.is_active)){
      filters.is_active = 1;
    }
    filters.department_uuid = [this.departmentUuid];
    filters.station_uuid = [this.stationUuid];
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

  public stockOverviewFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "stock_id,stock_name",
		is_active: 1
	};

  public onStockSelectedChanges(data?: AutoCompleteOption<InventoryMasterStockOverviewViewModel>): void {
		if (data?.data) {
			this.selectedStockInfo = data?.data;
			this.headerStockStateService.setSelectedStockInfo(data?.data);
		}
	}

}
