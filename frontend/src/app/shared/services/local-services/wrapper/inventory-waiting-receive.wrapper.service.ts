import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { InventoryWaitingReceiveHttpServices } from "../http/inventory-waiting-receive-http.service";
import { IInventoryWaitingReceiveFilters } from "@shared/models/interfaces/filters/IInventoryWaitingReceiveFilters";
import { InventoryWaitingReceiveItemViewModel, InventoryWaitingReceiveListModel } from "@shared/models/view/inventory-waiting-receive.view";

@Injectable()
export class InventoryWaitingReceiveWrapperServices {
	constructor(
		private waiting_receive_httpServices: InventoryWaitingReceiveHttpServices,
		private autocompleteService: AutocompleteService
	) {}

  getWaitingReceiveList(
		filters: IInventoryWaitingReceiveFilters
	): Observable<IDataV2<InventoryWaitingReceiveListModel>>{
		return this.waiting_receive_httpServices.getWaitingReceiveList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryWaitingReceiveListModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

  updateWaitingReceiveReject(payload: { id: number; reject_reason: string }): Observable<IBaseV2<string>> {
    return this.waiting_receive_httpServices.updateWaitingReceiveReject(payload)
  }		

  updateWaitingReceiveReceive(payload: { id: number, received_note:string, waiting_receive_item_request :Array<{ id: number, is_received:number}>}): Observable<IBaseV2<string>> {
    return this.waiting_receive_httpServices.updateWaitingReceiveReceive(payload)
  }

  getInventorManualDispatchByid(dispatchIds: number): Observable<any> {
		return this.waiting_receive_httpServices.getInventorManualDispatchByid(dispatchIds).pipe(map(response => response));
	}  

}
