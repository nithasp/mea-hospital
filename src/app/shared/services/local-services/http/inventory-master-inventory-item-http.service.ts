import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import {
	IInventoryDispenseHistory,
	IInventoryItemsSupplierData,
	IInventoryMasterInventoryItem,
	IInventoryPurchaseHistory
} from "@shared/models/interfaces/http/IInventoryMasterInventoryItem";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { IInventoryMasterInventoryItemFilters } from "@shared/models/interfaces/filters/IInventoryMasterInventoryItemFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

@Injectable()
export class InventoryMasterInventoryItemHttpServices {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}

	getInventoryItemList(
		filters: IInventoryMasterInventoryItemFilters = {}
	): Observable<IDataV2<IInventoryMasterInventoryItem>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IInventoryMasterInventoryItem>>>(`inventory/item-info`, filters)
			.pipe(map(response => response.data));
	}

	createNewInventoryItem(payload: any): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`inventory/item-info`, payload)
			.pipe(map(response => response.data));
	}

	getInventoryMasterItemByIds(itemIds: number): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`inventory/item-info/${itemIds}`)
			.pipe(map(response => response.data));
	}

	updateInventoryItemDetail(payload: any): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`inventory/item-info`, payload)
			.pipe(map(response => response.data));
	}

	getInventoryMasterItemLogsByIds(itemIds: number): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`inventory/item-info/logs/${itemIds}`)
			.pipe(map(response => response.data));
	}

	createInventoryMasterVendorSupplier(payload: any): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`inventory/item-info/supplier`, payload)
			.pipe(map(response => response));
	}

	getInventoryItemSupplierByItemIds(
		inventoryId: number,
		filters?: ICommonFiltersV2
	): Observable<IDataV2<IInventoryItemsSupplierData>> {
		const payload = {
			inventory_item_info_id: inventoryId
		};

		if (filters) {
			Object.assign(payload, filters);
		}

		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IInventoryItemsSupplierData>>>(`inventory/item-info/supplier`, payload)
			.pipe(map(response => response.data));
	}

	getInventoryMasterItemPurchaseDetailLogsById(itemId: number): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`inventory/item-info/logs/purchase-detail-history/${itemId}`)
			.pipe(map(response => response.data));
	}

	getVendorDetailsByItemId(itemId: number): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`inventory/item-info/history/vendor-list/${itemId}`)
			.pipe(map(response => response));
	}

	getPurchaseHistoryList(
		filters: ICommonFiltersV2 | any
	): Observable<{ total_amount: number; total_quantity: number; listing: IDataV2<IInventoryPurchaseHistory> }> {
		return this.baseGatewayHttpService
			.post<IBaseV2<{ total_amount: number; total_quantity: number; listing: IDataV2<IInventoryPurchaseHistory> }>>(
				`inventory/item-info/history/purchase-history`,
				filters
			)
			.pipe(map(response => response.data));
	}

	getDispenseHistoryList(
		filters: ICommonFiltersV2 | any
	): Observable<{ total_dispense_qty: number; listing: IDataV2<IInventoryDispenseHistory> }> {
		return this.baseGatewayHttpService
			.post<IBaseV2<{ total_dispense_qty: number; listing: IDataV2<IInventoryDispenseHistory> }>>(
				`inventory/item-info/history/purchase-history`,
				filters
			)
			.pipe(map(response => response.data));
	}
}
