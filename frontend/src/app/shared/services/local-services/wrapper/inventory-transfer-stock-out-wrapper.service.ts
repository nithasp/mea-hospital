import { map, Observable } from "rxjs";
import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IInventoryTransferStockFilters } from "@shared/models/interfaces/filters/IInventoryTransferStockFilters";
import {
  InventoryTransferStockInRejectHistoryViewModel,
	InventoryTransferStockListViewModel,
	InventoryTransferStockViewModel
} from "@shared/models/view/inventory-transfer-stock.view";
import { InventoryTransferStockOutHttpServices } from "../http/inventory-transfer-stock-out-http.service";
import { InventoryMasterBatchNoViewModel } from "@shared/models/view/inventory-master-batch-no.view";
import { InventoryDispatchPayload } from "@shared/models/payload/inventory-transfer-stock-out.payload";

@Injectable()
export class InventoryTransferStockOutWrapperServices {
	constructor(
		private transferStockOutHttpServices: InventoryTransferStockOutHttpServices,
		private autocompleteService: AutocompleteService
	) {}

	getTransferStockOutList(
		filters: IInventoryTransferStockFilters
	): Observable<IDataV2<InventoryTransferStockListViewModel>> {
		return this.transferStockOutHttpServices.getTransferStockOutList(filters).pipe(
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

	getTransferStockOutListById(trStockOutId: number): Observable<InventoryTransferStockViewModel> {
		return this.transferStockOutHttpServices
			.getTransferStockOutListById(trStockOutId)
			.pipe(map(response => InventoryTransferStockViewModel.mapFromHttpModel(response)));
	}

  getAutoBatchSelection(filters: any): Observable<Array<AutoCompleteOption<InventoryMasterBatchNoViewModel>>> {

    return this.transferStockOutHttpServices.getAutoBatchSelection(filters).pipe(
			map(response => {
				let formattedContent: Array<AutoCompleteOption<any>> = [];
				if (response?.data && Array.isArray(response.data)) {
					response.data.map(data => {
						formattedContent.push({
							value: data.batch_info?.batch_no,
							id: data.batch_info?.id,
              thaiValue: data?.batch_info?.batch_no,
							data: data
						});
					});
				}
				return formattedContent as Array<AutoCompleteOption<InventoryMasterBatchNoViewModel>>;
			})
		);
	}


  dispatchTransferRequestItems(payload: InventoryDispatchPayload) {
    return this.transferStockOutHttpServices.dispatchTransferRequestItems(payload);
  }

  cancelDispatchItem(payload : {id: number,tr_cancel_reason: string }, trId: number) {
    return this.transferStockOutHttpServices.cancelDispatchItem(payload, trId )
  }

  forceCompleteTr(payload: {reason: string}, trId: number) {
    return this.transferStockOutHttpServices.forceCompleteTr(payload, trId)
  }

  rejectTr(id: number){
    return this.transferStockOutHttpServices.rejectTr(id)
  }

  cancelDispatchLog(trId: number){
    return this.transferStockOutHttpServices.cancelDispatchLog(trId)
    .pipe(
      map(response => response?.canceled_items?.map(item => 
        InventoryTransferStockInRejectHistoryViewModel.mapFromHttpModel(item)
      ))
    );
  }
}
