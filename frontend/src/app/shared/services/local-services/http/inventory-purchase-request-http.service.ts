import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { InventoryPurchaseRequestPayload } from "@shared/models/payload/inventory-purchase-request.payload";
import { IInventoryPurchaseRequest } from "@shared/models/interfaces/http/IInventoryPurchaseRequest";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

@Injectable()
export class InventoryPurchaseRequestHttpService {
	constructor(private _baseGatewayHttpService: BaseGatewayHttpService) {}

	getFavoriteList(filters: any): Observable<IDataV2<any>> {
		return this._baseGatewayHttpService
			.postWrapper<IBaseV2<IDataV2<any>>>(`x`, filters, ErrorHandlerEnum.PR_FAVORITE_LIST)
			.pipe(map(response => response.data));
	}

  createPurchaseRequest(payload: InventoryPurchaseRequestPayload){
    return this._baseGatewayHttpService.patch<IBaseV2<string>>(`purchase-request`, payload)
    .pipe(map(response => response.data));
  }

  getAllPurchaseRequest(filters: ICommonFiltersV2 | any) : Observable<IDataV2<IInventoryPurchaseRequest>>  {
    return this._baseGatewayHttpService.postWrapper<IBaseV2<IDataV2<IInventoryPurchaseRequest>>>(`purchase-request/list`, filters, ErrorHandlerEnum.INVENTORY_PURCHASE_REQUEST_LIST)
    .pipe(map(response => response.data));
  }

  getPurchaseRequestById(id: number) : Observable<IInventoryPurchaseRequest> {
    return this._baseGatewayHttpService.get<IBaseV2<IInventoryPurchaseRequest>>(`purchase-request/${id}`)
    .pipe(map(response => response.data));
  }

  sendPurchaseRequest(id: number){
    return this._baseGatewayHttpService.patch<IBaseV2<string>>(`purchase-request/send/${id}`, {})
    .pipe(map(response => response.data))
  }

  cancelPurchaseRequest(cancelPayload: {id: number, cancel_note: string}) {
    return this._baseGatewayHttpService.patch<IBaseV2<string>>(`purchase-request/cancel`, cancelPayload)
    .pipe(map(response => response.data))
  }

  deletePrImage(id: number) {
    return this._baseGatewayHttpService.delete<IBaseV2<string>>(`purchase-request/document/${id}`)
    .pipe(map(response => response.data));
  }
}
