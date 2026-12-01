import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IInventoryDispatchAutoBatchFilters } from "@shared/models/interfaces/filters/IInventoryManualFilters";
import { IInventoryManualDispatch, IInventoryManualReceieve } from "@shared/models/interfaces/http/IInventoryManual";
import { InventoryManualReceiveNotepayload } from "@shared/models/payload/inventory-manual-receive.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class InventoryManualeHttpServices {
	constructor(private baseHttpService: BaseGatewayHttpService) {}

	getInventorManualReceieveList(filters: any): Observable<IDataV2<IInventoryManualReceieve>> {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryManualReceieve>>>(`manual-receive`, filters)
			.pipe(map(response => response.data));
	}

	getInventorManualDispatchList(filters: any): Observable<IDataV2<IInventoryManualDispatch>> {
		return this.baseHttpService
			.post<IBaseV2<IDataV2<IInventoryManualDispatch>>>(`manual-dispatch`, filters)
			.pipe(map(response => response.data));
	}

	getInventorManualReceieveByid(receiveIds: number): Observable<any> {
		return this.baseHttpService
			.get<IBaseV2<any>>(`manual-receive/${receiveIds}`)
			.pipe(map(response => response.data));
	}

	updateManualReceieveNote(payload: InventoryManualReceiveNotepayload): Observable<IBaseV2<any>> {
		return this.baseHttpService
			.patch<IBaseV2<any>>(`manual-receive/note`, payload)
			.pipe(map(response => response));
	}

	getManualReceiveFiles(filters: { id: number; lang: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseHttpService.getPDFPrint(`manual-receive/print`, filters);
	}

	updateManualReceieve(payload: any): Observable<IBaseV2<any>> {
		return this.baseHttpService.patch<IBaseV2<any>>(`manual-receive`, payload).pipe(map(response => response));
	}

	getInventorManualDispatchByid(dispatchIds: number): Observable<any> {
		return this.baseHttpService
			.get<IBaseV2<any>>(`manual-dispatch/${dispatchIds}`)
			.pipe(map(response => response.data));
	}

	updateManualDispatchNote(payload: InventoryManualReceiveNotepayload): Observable<IBaseV2<any>> {
		return this.baseHttpService
			.patch<IBaseV2<any>>(`manual-dispatch/note`, payload)
			.pipe(map(response => response));
	}

	getManualDispatchFiles(filters: { id: number; lang: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseHttpService.getPDFPrint(`manual-dispatch/print`, filters);
	}

	updateManualDispatch(payload: any): Observable<IBaseV2<any>> {
		return this.baseHttpService.patch<IBaseV2<any>>(`manual-dispatch`, payload).pipe(map(response => response));
	}

	getAutoBatchSelection(filters: any): Observable<IDataV2<IInventoryDispatchAutoBatchFilters>> {
		return this.baseHttpService
			.get<IBaseV2<IDataV2<IInventoryDispatchAutoBatchFilters>>>(`inventory/batch`, filters)
			.pipe(map(response => response.data));
	}
}
