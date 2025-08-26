import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { InventoryManualReceiveNotepayload } from "@shared/models/payload/inventory-manual-receive.payload";
import {
	InventoryManualDispatchViewModel,
	InventoryManualReceieveViewModel
} from "@shared/models/view/inventory-Manual";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { InventoryManualeHttpServices } from "../http/inventory-manual-http.service";

@Injectable()
export class InventoryManualWrapperServices {
	constructor(
		private inventoryManualeHttpServices: InventoryManualeHttpServices,
		private autocompleteService: AutocompleteService
	) {}

	getInventorManualReceieveList(filters: any): Observable<IDataV2<InventoryManualReceieveViewModel>> {
		return this.inventoryManualeHttpServices.getInventorManualReceieveList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => InventoryManualReceieveViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getInventorManualDispatchList(filters: any): Observable<IDataV2<InventoryManualDispatchViewModel>> {
		return this.inventoryManualeHttpServices.getInventorManualDispatchList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => InventoryManualDispatchViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getManualReceiveById(receiveIds: number): Observable<any> {
		return this.inventoryManualeHttpServices.getInventorManualReceieveByid(receiveIds).pipe(map(response => response));
	}

	updateManualReceieveNote(payload: InventoryManualReceiveNotepayload): Observable<IBaseV2<any>> {
		return this.inventoryManualeHttpServices.updateManualReceieveNote(payload);
	}

	getManualReceivePrint(filters: { id: number; lang: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.inventoryManualeHttpServices.getManualReceiveFiles(filters);
	}

	updateManualReceieve(payload: any): Observable<IBaseV2<any>> {
		return this.inventoryManualeHttpServices.updateManualReceieve(payload);
	}

	getInventorManualDispatchByid(dispatchIds: number): Observable<any> {
		return this.inventoryManualeHttpServices.getInventorManualDispatchByid(dispatchIds).pipe(map(response => response));
	}

	updateManualDispatchNote(payload: InventoryManualReceiveNotepayload): Observable<IBaseV2<any>> {
		return this.inventoryManualeHttpServices.updateManualDispatchNote(payload);
	}

	getManualDispatchPrint(filters: { id: number; lang: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.inventoryManualeHttpServices.getManualDispatchFiles(filters);
	}

	updateManualDispatch(payload: any): Observable<IBaseV2<any>> {
		return this.inventoryManualeHttpServices.updateManualDispatch(payload);
	}

	getInventorManualReceieveAutoCompleteList(
		filters: any
	): Observable<Array<AutoCompleteOption<InventoryManualReceieveViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryManualReceieveViewModel>(
			this.inventoryManualeHttpServices.getInventorManualReceieveList(filters),
			(item: InventoryManualReceieveViewModel) => {
				const mappedItem = AutoCompleteOption.mapData<InventoryManualReceieveViewModel>(item, ["id"], ["received_no"]);
				return mappedItem;
			}
		);
	}

	getAutoBatchSelection(filter: any): Observable<any> {
		return this.inventoryManualeHttpServices.getAutoBatchSelection(filter).pipe(map(response => response));
	}
}
