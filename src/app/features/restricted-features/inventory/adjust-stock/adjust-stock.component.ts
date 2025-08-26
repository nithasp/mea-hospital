import { Component } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { getCurrentDepartment, getCurrentNursingStation, isNullOrUndefined } from '@shared/functions';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';

@Component({
  selector: 'app-adjust-stock',
  templateUrl: './adjust-stock.component.html',
  styleUrl: './adjust-stock.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryAdjustStock" }]
})
export class AdjustStockComponent {
  public departmentUuid: string = getCurrentDepartment();
  public stationUuid: string = getCurrentNursingStation();
  public stockNameControl = new FormControl();

  constructor(
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
    protected router: Router,
  ){

  }

  public stockOverviewListApi = (filters: ICommonFiltersV2 | any) => {
    if(isNullOrUndefined(filters.is_active)){
      filters.is_active = 1;
    }
    filters.department_uuid = [this.departmentUuid];
    filters.station_uuid = [this.stationUuid];
    filters.is_active_in_stock = true;
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

  public stockOverviewFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15,
		search_in: "stock_id,stock_name",
		is_active: 1
	};

  public onStockSelectedChanges() {
    this.stockOverviewWrapperServices.currentStockSelected$.next(this.stockNameControl.value)
   }

}
