import { map, Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { InventoryTransferStockInHttpServices } from "../http/inventory-transfer-stock-in-http.service";
import { IInventoryTransferStockFilters } from "@shared/models/interfaces/filters/IInventoryTransferStockFilters";
import {
  InventoryTransferStockInRejectHistoryViewModel,
	InventoryTransferStockListViewModel,
	InventoryTransferStockRequestItemsViewModel,
	InventoryTransferStockViewModel
} from "@shared/models/view/inventory-transfer-stock.view";
import { InventoryTransferStockInPayload } from "@shared/models/payload/inventory-transfer-stock-in.payload";

@Injectable()
export class InventoryTransferStockInWrapperServices {
	constructor(
		private transferStockInHttpServices: InventoryTransferStockInHttpServices,
		private autocompleteService: AutocompleteService
	) {}

	getTransferStockInList(
		filters: IInventoryTransferStockFilters
	): Observable<IDataV2<InventoryTransferStockListViewModel>> {
		return this.transferStockInHttpServices.getTransferStockInList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryTransferStockListViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getTransferStockInListById(trStockInId: number): Observable<InventoryTransferStockViewModel> {
		return this.transferStockInHttpServices
			.getTransferStockInListById(trStockInId)
			.pipe(map(response => InventoryTransferStockViewModel.mapFromHttpModel(response)));
	}

	createOrUpdateTransferStockIn(payload: InventoryTransferStockInPayload): Observable<IBaseV2<string>> {
		return this.transferStockInHttpServices.createOrUpdateTransferStockIn(payload);
	}

	cancelTransferRequest(payload: { id: number; tr_cancel_reason: string }): Observable<IBaseV2<string>> {
		return this.transferStockInHttpServices.cancelTransferRequest(payload);
	}

	sendTransferRequest(trStockInId: number): Observable<IBaseV2<string>> {
		return this.transferStockInHttpServices.sendTransferRequest(trStockInId);
	}

	submitTRReceive(payload: {
		tr_id: number;
		receive_requests: { id: number; is_received: number }[];
		received_note: string;
	}): Observable<IBaseV2<string>> {
		return this.transferStockInHttpServices.submitTRReceive(payload);
	}

	rejectTRItemById(payload: { tr_req_item_id: number, requested_stock: number }): Observable<IBaseV2<string>> {
		return this.transferStockInHttpServices.rejectTRItemById(payload);
	}

	receiveRejectTR(payload: { tr_id: number; tr_reject_reason: string }): Observable<IBaseV2<string>> {
		return this.transferStockInHttpServices.receiveRejectTR(payload);
	}

	receiveRejectHistoryLog(payload: { id: number }): Observable<IDataV2<InventoryTransferStockInRejectHistoryViewModel>> {
		return this.transferStockInHttpServices.receiveRejectHistoryLog(payload).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryTransferStockInRejectHistoryViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

  deleteTRItemById(tr_req_item_id: number): Observable<IBaseV2<string>> {
		return this.transferStockInHttpServices.deleteTRItemById(tr_req_item_id);
	}
}
