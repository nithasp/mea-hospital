import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IInventoryItemsSupplierData } from "@shared/models/interfaces/http/IInventoryMasterInventoryItem";
import { InventoryItemsPayload } from "@shared/models/payload/inventory-master-items-vendor-supplier.payload";
import {
	InventoryDispenseHistoryViewModel,
	InventoryMasterInventoryItemViewModel,
	InventoryPurchaseHistoryViewModel
} from "@shared/models/view/inventory-master-inventory-item.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { InventoryMasterInventoryItemHttpServices } from "../http/inventory-master-inventory-item-http.service";
import { IInventoryMasterInventoryItemFilters } from "@shared/models/interfaces/filters/IInventoryMasterInventoryItemFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

@Injectable()
export class InventoryMasterInventoryItemWrapperServices {
	constructor(
		private inventoryMasterInventoryItemHttpServices: InventoryMasterInventoryItemHttpServices,
		private autocompleteService: AutocompleteService
	) {}

	getInventoryItemList(
		filters: IInventoryMasterInventoryItemFilters
	): Observable<IDataV2<InventoryMasterInventoryItemViewModel>> {
		return this.inventoryMasterInventoryItemHttpServices.getInventoryItemList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterInventoryItemViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	createNewInventoryItem(payload: any): Observable<IBaseV2<string>> {
		return this.inventoryMasterInventoryItemHttpServices.createNewInventoryItem(payload);
	}

	getInventoryMasterItemByIds(supplierID: number): Observable<InventoryMasterInventoryItemViewModel> {
		return this.inventoryMasterInventoryItemHttpServices
			.getInventoryMasterItemByIds(supplierID)
			.pipe(map(response => InventoryMasterInventoryItemViewModel.mapFromHttpModel(response)));
	}

	updateInventoryItemDetail(payload: any): Observable<IBaseV2<string>> {
		return this.inventoryMasterInventoryItemHttpServices.updateInventoryItemDetail(payload);
	}

	getInventoryItemListAutocomplete(
		filters: IInventoryMasterInventoryItemFilters
	): Observable<AutoCompleteOption<InventoryMasterInventoryItemViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterInventoryItemViewModel>(
			this.getInventoryItemList(filters),
			item => AutoCompleteOption.mapData<InventoryMasterInventoryItemViewModel>(item, ["id"], ["item_name"])
		);
	}

	getInventoryItemListItemIdAutocomplete(
		filters: IInventoryMasterInventoryItemFilters
	): Observable<AutoCompleteOption<InventoryMasterInventoryItemViewModel>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterInventoryItemViewModel>(
			this.getInventoryItemList(filters),
			item => AutoCompleteOption.mapData<InventoryMasterInventoryItemViewModel>(item, ["id"], ["item_id"])
		);
	}

	getInventoryMasterItemLogsByIds(itemID: number): Observable<any> {
		return this.inventoryMasterInventoryItemHttpServices
			.getInventoryMasterItemLogsByIds(itemID)
			.pipe(map(response => response));
	}

	createInventoryMasterVendorSupplier(payload: InventoryItemsPayload): Observable<IBaseV2<string>> {
		return this.inventoryMasterInventoryItemHttpServices.createInventoryMasterVendorSupplier(payload);
	}

	getInventoryMasterSupplierByItemIds(inventoryId: number): Observable<any> {
		return this.inventoryMasterInventoryItemHttpServices
			.getInventoryItemSupplierByItemIds(inventoryId)
			.pipe(map(response => response));
	}

	getVendorItemListAutocomplete(
		itemId: number,
		filters: ICommonFiltersV2
	): Observable<AutoCompleteOption<IInventoryItemsSupplierData>[]> {
		return this.autocompleteService.getAutocompleteOptionsV2<IInventoryItemsSupplierData>(
			this.inventoryMasterInventoryItemHttpServices.getInventoryItemSupplierByItemIds(itemId, filters),
			item =>
				AutoCompleteOption.mapData<IInventoryItemsSupplierData>(item, ["vendor_id", "id"], ["vendor_id", "vendor_name"])
		);
	}

	getInventoryMasterItemPurchaseDetailLogsById(itemID: number): Observable<any> {
		return this.inventoryMasterInventoryItemHttpServices
			.getInventoryMasterItemPurchaseDetailLogsById(itemID)
			.pipe(map(response => response));
	}

	getVendorDetailsByItemId(id: number): Observable<AutoCompleteOption<any>[]> {
		return this.inventoryMasterInventoryItemHttpServices.getVendorDetailsByItemId(id).pipe(
			map(response => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				if (response?.data && Array.isArray(response.data)) {
					response.data.map(vendorData => {
						formattedContent.push({
							value: vendorData.vendor_name,
							id: vendorData.vendor_id,
							thaiValue: vendorData?.vendor_name,
							data: vendorData
						});
					});
				}
				return formattedContent as Array<AutoCompleteOption<any>>;
			})
		);
	}

	getStockListByItemId(id: number): Observable<AutoCompleteOption<any>[]> {
		return this.inventoryMasterInventoryItemHttpServices.getInventoryMasterItemByIds(id).pipe(
			map(response => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				if (response?.stock_overviews && Array.isArray(response?.stock_overviews)) {
					response?.stock_overviews.map((item: any) => {
						formattedContent.push({
							value: item.stock_overview.stock_name,
							id: item.stock_overview.id,
							thaiValue: item.stock_overview.stock_name,
							data: item
						});
					});
				}
				return formattedContent as Array<AutoCompleteOption<any>>;
			})
		);
	}

	getPurchaseHistoryList(filters: ICommonFiltersV2 | any): Observable<{
		total_amount: number;
		total_quantity: number;
		listing: IDataV2<InventoryPurchaseHistoryViewModel>;
	}> {
		return this.inventoryMasterInventoryItemHttpServices.getPurchaseHistoryList(filters).pipe(
			map(response => {
				if (response?.listing.content) {
					let formattedContent = response.listing?.content.map(item =>
						InventoryPurchaseHistoryViewModel.mapFromHttpModel(item)
					);
					return { ...response, listing: { ...response.listing, content: formattedContent } };
				} else return response as any;
			})
		);
	}

	getDispenseHistoryList(filters: ICommonFiltersV2 | any): Observable<{
		total_dispense: number;
    listing: IDataV2<InventoryDispenseHistoryViewModel>;
	}> {
		return this.inventoryMasterInventoryItemHttpServices.getDispenseHistoryList(filters).pipe(
			map(response => {
				if (response?.listing.content) {
					let formattedContent = response.listing?.content.map(item =>
						InventoryDispenseHistoryViewModel.mapFromHttpModel(item)
					);
          return { ...response, listing: { ...response.listing, content: formattedContent } };
				} else return response as any;
			})
		);
	}
}
