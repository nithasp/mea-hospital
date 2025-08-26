import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { map, Observable } from "rxjs";
import { InventoryPurchaseRequestHttpService } from "../http/inventory-purchase-request-http.service";
import { PrFavoriteViewModel } from "@shared/models/view/pr-favorite.view";
import { InventoryPurchaseRequestPayload } from "@shared/models/payload/inventory-purchase-request.payload";
import { InventoryPurchaseRequestViewModel } from "@shared/models/view/inventory-purchase-request.view";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";

@Injectable()
export class InventoryPurchaseRequestWrapperService {
	constructor(private _httpService: InventoryPurchaseRequestHttpService) {}

	getFavoriteList(filters: any): Observable<IDataV2<PrFavoriteViewModel>> {
		return this._httpService.getFavoriteList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => PrFavoriteViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}


  createPurchaseRequest(payload: InventoryPurchaseRequestPayload) {
    return this._httpService.createPurchaseRequest(payload);
  }

  getPurchaseRequestById(id: number){
    return this._httpService.getPurchaseRequestById(id)
    .pipe(map(response => InventoryPurchaseRequestViewModel.mapFromHttpModel(response)));

  }

  getAllPurchaseRequest(filters: ICommonFiltersV2 | any ) : Observable<IDataV2<InventoryPurchaseRequestViewModel>> {
    return this._httpService.getAllPurchaseRequest(filters).pipe(
      map(response => {
        if (response?.content) {
          let formattedContent = response.content.map(item => InventoryPurchaseRequestViewModel.mapFromHttpModel(item));
          return { ...response, content: formattedContent };
        } else return response as any;
      })
    )
  }


  sendPurchaseRequest(id: number){
    return this._httpService.sendPurchaseRequest(id);
  }

  cancelPurchaseRequest(cancelPayload: {id: number, cancel_note: string}) {
    return this._httpService.cancelPurchaseRequest(cancelPayload);
  }

  deletePrImage(id: number) {
    return this._httpService.deletePrImage(id);
  }

}
