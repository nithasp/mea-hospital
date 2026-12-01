import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IIncomingPrFilter } from "@shared/models/interfaces/filters/IIncomingPrFilter";
import { IGroupPr } from "@shared/models/interfaces/http/IGroupPr";
import { IIncomingPr } from "@shared/models/interfaces/http/IIncomingPr";
import { IInventoryPOReceive } from "@shared/models/interfaces/http/IInventoryPOReceive";
import { ProcurementPurchaseOrderPayload } from "@shared/models/payload/procurement-purchase-order.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { map, Observable } from "rxjs";

@Injectable()
export class ProcurementIncomingPrHttpService {
	constructor(private _baseGatewayHttpService: BaseGatewayHttpService) {}

	getIncomingPrList(filters: IIncomingPrFilter = {}): Observable<IDataV2<IIncomingPr>> {
		return this._baseGatewayHttpService
			.postWrapper<IBaseV2<IDataV2<IIncomingPr>>>(
				`purchase-request/list`,
				filters,
				ErrorHandlerEnum.PROCUREMENT_INCOMING_PR_LIST
			)
			.pipe(map(response => response.data));
	}

	getAllIncomingPr(ids: number[]): Observable<IGroupPr> {
		return this._baseGatewayHttpService
			.patchWrapper<IBaseV2<IGroupPr>>(
				`purchase-order/group-pr`,
				{
					pr_ids: ids
				},
				ErrorHandlerEnum.PROCUREMENT_INCOMING_PR_SELECTED_IDS
			)
			.pipe(map(response => response.data));
	}

	createPo(payload: ProcurementPurchaseOrderPayload[]): Observable<number[]> {
		return this._baseGatewayHttpService
			.post<IBaseV2<number[]>>("purchase-order", payload)
			.pipe(map(response => response.data));
	}

	updatePo(payload: ProcurementPurchaseOrderPayload): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>("purchase-order", payload)
			.pipe(map(response => response.data));
	}

	getPoItemInfobyId(po_id: number): Observable<IInventoryPOReceive> {
		return this._baseGatewayHttpService
			.get<IBaseV2<IInventoryPOReceive>>(`purchase-order/${po_id}`)
			.pipe(map(response => response.data));
	}

	cancelPo(ids: number[], reason: string): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>("purchase-order/cancel", {
				po_ids: ids,
				reason
			})
			.pipe(map(response => response.data));
	}

	sendToVendor(id: number): Observable<string> {
		return this._baseGatewayHttpService
			.patch<IBaseV2<string>>(`purchase-order/send/${id}`, {})
			.pipe(map(response => response.data));
	}
}
