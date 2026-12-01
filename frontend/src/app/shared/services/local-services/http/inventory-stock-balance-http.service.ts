import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { InventoryStockBalancePayload } from "@shared/models/payload/inventory-stock-balance.payload";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { IInventoryStockBalance } from "@shared/models/interfaces/http/IInventoryStockBalance";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { InventoryStockBalancePrepackStickerPayload } from "@shared/models/payload/inventory-stock-balance-prepack-sticker.payload";
import { PDFSource } from "ng2-pdf-viewer";
import { IInventoryStockBalanceAllStock } from "@shared/models/interfaces/http/IInventoryStockBalanceAllStock";

@Injectable()
export class InventoryStockBalanceHttpServices {
	constructor(private baseHttpService: BaseGatewayHttpService) {}
  isDuplicateInventoryItem(payload: { stock_id: number; inventory_type_id: number; inventory_item_info_id: number; }) : Observable<boolean>{
    return this.baseHttpService.post<IBaseV2<boolean>>(`stock/balance/duplicate`, payload)
    .pipe(map(response => response.data))
  }

  createStockBalance(payload: InventoryStockBalancePayload){
    return this.baseHttpService.post<IBase<string>>(`stock/balance`, payload)
    .pipe(map(response => response.data));
  }

  getStockBalanceList(filters: ICommonFiltersV2 | any) : Observable<IDataV2<IInventoryStockBalance>> {
    return this.baseHttpService.post<IBaseV2<IDataV2<IInventoryStockBalance>>>(`stock/balance/list`, filters)
    .pipe(map(response => response.data));
  }

  getStockBalanceById(id: number) {
    return this.baseHttpService.get<IBaseV2<IInventoryStockBalance>>(`stock/balance/${id}`)
    .pipe(map(response => response.data));
  }
  
  postXlsx(filters: any) {
    return this.baseHttpService.postXlsx(`stock/balance/export-stock-balance`, filters).pipe(map(response => response));
  }

  printPrepackSticker(payload: InventoryStockBalancePrepackStickerPayload){
    return this.baseHttpService.post<IBaseV2<any>>(`stock/balance/print/pre-pack`, payload)
    .pipe(map(response => response));
  }
  
  getStockBalanceAllStock(filters: ICommonFiltersV2 | any) : Observable<IDataV2<IInventoryStockBalanceAllStock>> {
    return this.baseHttpService.post<IBaseV2<IDataV2<any>>>(`stock/balance/view`, filters)
    .pipe(map(response => response.data));
  }

  getStockBalanceItemMovement(filters: ICommonFiltersV2 | any) : Observable<IDataV2<any>> {
    return this.baseHttpService.post<IBaseV2<IDataV2<any>>>(`stock/balance/movement`, filters)
    .pipe(map(response => response.data));
  }
}
