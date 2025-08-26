import { map, Observable , BehaviorSubject} from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { InventoryMasterStockOverviewPayload } from "@shared/models/payload/inventory-master-stock-overview.payload";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { InventoryMasterStockOverviewHttpServices } from "../http/inventory-master-stock-overview-http.service";
import { IInventoryAdjustStock } from "@shared/models/interfaces/http/IInventoryAdjustStock";
@Injectable()
export class InventoryMasterStockOverviewWrapperServices {
	constructor(
		private stockOverviewHttpServices: InventoryMasterStockOverviewHttpServices,
		private autocompleteService: AutocompleteService
	) {}

  public currentStockSelected$ = new BehaviorSubject<null |number>(null)

	getStockList(
		filters: IInventoryMasterStockOverviewFilters
	): Observable<IDataV2<InventoryMasterStockOverviewViewModel>> {
		return this.stockOverviewHttpServices.getStockList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item =>
						InventoryMasterStockOverviewViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getStockListAutoCompeleteOptionsByName(
		filters: IInventoryMasterStockOverviewFilters
	): Observable<Array<AutoCompleteOption<InventoryMasterStockOverviewViewModel>>> {
		return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterStockOverviewViewModel>(
			this.stockOverviewHttpServices.getStockList(filters) as any,
			(item: any) => {
				const mappedItem = AutoCompleteOption.mapData<InventoryMasterStockOverviewViewModel>(
					InventoryMasterStockOverviewViewModel.mapFromHttpModel(item),
					["id"],
					["stock_name"]
				);
				return mappedItem;
			}
		);
	}

	// getBatchNoListAutoCompeleteOptions(
	// 	filters: any
	// ): Observable<Array<AutoCompleteOption<InventoryMasterBatchNoViewModel>>> {
	// 	return this.autocompleteService.getAutocompleteOptionsV2<InventoryMasterBatchNoViewModel>(
	// 		this.stockOverviewHttpServices.getBatchNoList(filters),
	// 		(item: any) => {
	// 			const mappedItem = AutoCompleteOption.mapData<InventoryMasterBatchNoViewModel>(
	// 				InventoryMasterBatchNoViewModel.mapFromHttpModel(item),
	// 				["id"],
	// 				["batch_no"]
	// 			);
	// 			return mappedItem;
	// 		}
	// 	);
	// }

	createStockView(payload: InventoryMasterStockOverviewPayload): Observable<any> {
		return this.stockOverviewHttpServices.createStockView(payload).pipe(map(response => response));
	}

	updateStockView(payload: InventoryMasterStockOverviewPayload, Id: number): Observable<any> {
		return this.stockOverviewHttpServices.updateStockView(payload, Id).pipe(map(response => response));
	}

	getStockViewById(stockOverviewId: number): Observable<InventoryMasterStockOverviewViewModel> {
		return this.stockOverviewHttpServices
			.getStockViewById(stockOverviewId)
			.pipe(map(response => InventoryMasterStockOverviewViewModel.mapFromHttpModel(response)));
	}

	getStockListAutoCompeleteOptionsByItemID(itemId: number): Observable<any> {
		return this.stockOverviewHttpServices.getStockListById(itemId).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map((item: any) =>
						InventoryMasterStockOverviewViewModel.mapFromHttpModel(item)
					);
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	printTransferRequest(
		id: number,
		isLocal: boolean,
		type: "Original" | "Copy" = "Original"
	): Observable<IBaseV2<{ Pdf: any }>> {
		return this.stockOverviewHttpServices.printTransferRequest(id, isLocal, type);
	}

  getAdjustStockList(payload:any):Observable<IDataV2<IInventoryAdjustStock>>{
    return  this.stockOverviewHttpServices.getAdjustStockList(payload)
    .pipe(map(response => response.data));
  }

  createAdjustStockList(payload: any):Observable<string>{
    return  this.stockOverviewHttpServices.createAdjustStockList(payload)
    .pipe(map(response => response.data));
  }

  getHistoryList(payload:any){
    return this.stockOverviewHttpServices.getHistoryList(payload)
    .pipe(map(response => response.data));
  }

}