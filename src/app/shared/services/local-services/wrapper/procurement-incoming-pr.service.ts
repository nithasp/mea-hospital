import { Injectable } from "@angular/core";
import { ProcurementIncomingPrHttpService } from "../http/procurement-incoming-pr-http.service";
import { map, Observable, shareReplay } from "rxjs";
import { ProcurementIncomingPrViewModel } from "@shared/models/view/procurement-incoming-pr.view";
import { IIncomingPrFilter } from "@shared/models/interfaces/filters/IIncomingPrFilter";
import { ProcurementIncomingPrGroupPrViewModel } from "@shared/models/view/procurement-incoming-pr-group-pr.view";
import { ProcurementPurchaseOrderPayload } from "@shared/models/payload/procurement-purchase-order.payload";
import { InventoryPOReceiveViewModel } from "@shared/models/view/inventory-po-receive.view";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";

@Injectable()
export class ProcurementIncomingPrWrapperService {
	constructor(
		private _httpService: ProcurementIncomingPrHttpService,
		private _sharedWrapperService: SharedWrapperService
	) {}

	getIncomingPrList(filters: IIncomingPrFilter): Observable<IDataV2<ProcurementIncomingPrViewModel>> {
		return this._httpService.getIncomingPrList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => ProcurementIncomingPrViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getAllIncomingPr(ids: number[]): Observable<ProcurementIncomingPrGroupPrViewModel> {
		return this._httpService
			.getAllIncomingPr(ids)
			.pipe(map(res => ProcurementIncomingPrGroupPrViewModel.mapFromHttpModel(res)));
	}

	createPo(payload: ProcurementPurchaseOrderPayload[]): Observable<number[]> {
		return this._httpService.createPo(payload);
	}

	updatePo(payload: ProcurementPurchaseOrderPayload): Observable<string> {
		return this._httpService.updatePo(payload);
	}

	getPoItemInfobyId(po_id: number): Observable<InventoryPOReceiveViewModel> {
		return this._httpService
			.getPoItemInfobyId(po_id)
			.pipe(map(response => InventoryPOReceiveViewModel.mapFromHttpModel(response)));
	}

	cancelPo(ids: number[], reason: string): Observable<string> {
		return this._httpService.cancelPo(ids, reason);
	}

	sendToVendor(id: number): Observable<string> {
		return this._httpService.sendToVendor(id);
	}

	getPrStatusEnum() {
		return this._sharedWrapperService
			.getEnumTypeComboFilter({
				enum_type: EnumTypesApiEnum.PR_STATUS
			})
			.pipe(shareReplay());
	}
}
