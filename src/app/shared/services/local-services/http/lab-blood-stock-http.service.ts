import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { setFilter } from "@shared/functions/form.functions";
import { ICorpLabItem } from "@shared/models/interfaces/http/ICorpLabItem";
import { ILabBloodStock } from "@shared/models/interfaces/http/ILabBloodStock";
import { ILabBloodBankFilter } from "@shared/models/interfaces/filters/ILabBloodBankFilter";
import { LabBloodStockPayload } from "@shared/models/payload/lab-blood-stock.payload";
import { LabBloodDisposePayload } from "@shared/models/payload/lab-blood-dispose.payload";
import { LabBloodReservePayload } from "@shared/models/payload/lab-blood-reserve.payload";
import { ILabBloodReserved } from "@shared/models/interfaces/http/ILabBloodReserved";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";

@Injectable()
export class LabBloodStockHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getLabBloodStockList(filters: ILabBloodBankFilter): Observable<IDataV2<ILabBloodStock>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<ILabBloodStock>>>(`blood_stock/list`, filters)
			.pipe(map(response => response.data));
	}

	getLabBloodStockById(stockId: number): Observable<ILabBloodStock> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ILabBloodStock>>(`blood_stock/${stockId}`)
			.pipe(map(response => response.data));
	}

	createLabBloodStock(payload: LabBloodStockPayload): Observable<ILabBloodStock> {
		return this.baseGatewayHttpService
			.post<IBaseV2<ILabBloodStock>>(`blood_stock`, payload)
			.pipe(map(response => response.data));
	}

	updateLabBloodStock(stockId: number, payload: LabBloodStockPayload): Observable<ILabBloodStock> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<ILabBloodStock>>(`blood_stock/${stockId}`, payload)
			.pipe(map(response => response.data));
	}

	getLabItemList(filters: any): Observable<IDataV2<ICorpLabItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpLabItem>>>(`lab_item`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	disposeBloodStock(type: string, payload: LabBloodDisposePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`blood_dispose?type=${type}`, payload);
	}

	reserveBloodStock(payload: LabBloodReservePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`blood_reserve`, payload);
	}
}
