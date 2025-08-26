import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IInventoryPoReceiveFilters } from "@shared/models/interfaces/filters/IInventoryPoReceiveFilters";
import { InventoryPOReceivePayload } from "@shared/models/payload/inventory-po-receive.payload";
import {
	InventoryPOReceiveBaseViewModel,
	InventoryPOReceiveViewModel
} from "@shared/models/view/inventory-po-receive.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";

import { InventoryPoReceiveHttpServices } from "../http/inventory-po-receive-http.service";

@Injectable()
export class InventoryPoReceiveWrapperServices {
	constructor(
		private poReceiveHttpServices: InventoryPoReceiveHttpServices,
		private autocompleteService: AutocompleteService
	) {}

	getPoReceiveList(filters: IInventoryPoReceiveFilters): Observable<IDataV2<InventoryPOReceiveBaseViewModel>> {
		return this.poReceiveHttpServices.getPoReceiveList(filters).pipe(
			map(response => {
				if (response) {
					let formattedContent = response;
					return { content: formattedContent };
				} else return response as any;
			})
		);
	}

	getPoReceiveListCount(filters: IInventoryPoReceiveFilters): Observable<IDataV2<InventoryPOReceiveBaseViewModel>> {
		return this.poReceiveHttpServices.getPoReceiveList(filters).pipe(
			map(response => {
				if (response) {
					let formattedContent = response;
					return { content: formattedContent };
				} else return response as any;
			})
		);
	}

	updatePoReceiveArrival(po_id: number): Observable<IDataV2<any>> {
		return this.poReceiveHttpServices.updatePoReceiveArrival(po_id, {}).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	getPoItemInfobyId(po_id: number): Observable<InventoryPOReceiveViewModel> {
		return this.poReceiveHttpServices
			.getPoItemInfobyId(po_id)
			.pipe(map(response => InventoryPOReceiveViewModel.mapFromHttpModel(response)));
	}

	updateReceivedItems(payload: InventoryPOReceivePayload): Observable<IDataV2<any>> {
		return this.poReceiveHttpServices.updateReceivedItems(payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}

	forceCompletePoReceicve(payload: { id: number; complete_note: string }): Observable<IBaseV2<string>> {
		return this.poReceiveHttpServices.forceCompletePoReceicve(payload);
	}

  updateWrongInvStatus(payload:{po_id:number, wrong_inv:number}): Observable<IDataV2<any>> {
		return this.poReceiveHttpServices.updateWrongInvStatus(payload).pipe(
			map(response => {
				return response as any;
			})
		);
	}
}
