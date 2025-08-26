import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { InventoryStockBalanceHttpServices } from "../http/inventory-stock-balance-http.service";
import { InventoryStockBalancePayload } from "@shared/models/payload/inventory-stock-balance.payload";
import { InventoryStockBalanceViewModel } from "@shared/models/view/inventory-stock-balance.view";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryStockBalancePrepackStickerPayload } from "@shared/models/payload/inventory-stock-balance-prepack-sticker.payload";
import { InventoryStockBalanceAllStockViewModel } from "@shared/models/view/inventory-stock-balance-all-stock.view";

@Injectable()
export class InventoryStockBalanceWrapperServices {
	constructor(
		private stockBalanceHttpServices: InventoryStockBalanceHttpServices,
		private autocompleteService: AutocompleteService
	) {}


  isDuplicateInventoryItem(payload: {stock_id: number, inventory_type_id: number, inventory_item_info_id: number }): Observable<boolean>{
    return this.stockBalanceHttpServices.isDuplicateInventoryItem(payload)
  }

  createStockBalance(payload: InventoryStockBalancePayload) {
    return this.stockBalanceHttpServices.createStockBalance(payload)
  }

  getStockBalanceList(filters: ICommonFiltersV2 | any) : Observable<IDataV2<InventoryStockBalanceViewModel>> {
    
    return this.stockBalanceHttpServices.getStockBalanceList(filters).pipe(
      map(response => {
        if (response?.content) {
          let formattedContent = response.content.map(item => InventoryStockBalanceViewModel.mapFromHttpModel(item));
          return { ...response, content: formattedContent };
        } else return response as any;
      })
    )
  }

  exportXLSX(filters: any) {
		return this.stockBalanceHttpServices.postXlsx(filters);
	}


  getStockBalanceById(id: number) {
    return this.stockBalanceHttpServices.getStockBalanceById(id)
    .pipe(map(response => InventoryStockBalanceViewModel.mapFromHttpModel(response)));
  }
  
  getStockBalanceAllStock(filters: ICommonFiltersV2 | any) : Observable<IDataV2<InventoryStockBalanceAllStockViewModel>> {
    return this.stockBalanceHttpServices.getStockBalanceAllStock(filters).pipe(
      map(response => {
        if (response?.content) {
          let formattedContent = response.content.map(item => InventoryStockBalanceAllStockViewModel.mapFromHttpModel(item));
          return { ...response, content: formattedContent };
        } else return response as any;
      })
    )
  }

  printPrepackSticker(payload:InventoryStockBalancePrepackStickerPayload){
    return this.stockBalanceHttpServices.printPrepackSticker(payload);
  }
  
  getStockBalanceItemMovement(filters: ICommonFiltersV2 | any) : Observable<IDataV2<any>> {
    return this.stockBalanceHttpServices.getStockBalanceItemMovement(filters).pipe(
      map(response => {
        if (response?.content) {
          let formattedContent = response.content;
          return { ...response, content: formattedContent };
        } else return response as any;
      })
    )
  }


}
