import { Injectable } from "@angular/core";
import { isEqual } from "lodash";
import { BehaviorSubject } from "rxjs";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";

@Injectable({ providedIn: "root" })
export class InventoryHeaderStockStateService {
	public _selectedStockInfo$ = new BehaviorSubject<InventoryMasterStockOverviewViewModel | null>(null);
	public _tabItemCountRefresh$ = new BehaviorSubject<boolean | null>(false);

	get selectedStock(): InventoryMasterStockOverviewViewModel | null {
		return this._selectedStockInfo$.value;
	}

	setSelectedStockInfo(outlet: InventoryMasterStockOverviewViewModel | null) {
		if (!isEqual(outlet, this.selectedStock)) {
			this._selectedStockInfo$.next(outlet);
		}
	}

	trigerTabItemCountRefresh(value: boolean | null) {
		this._tabItemCountRefresh$.next(value);
	}
}
