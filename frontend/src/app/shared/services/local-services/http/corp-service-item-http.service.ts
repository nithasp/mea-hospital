import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { ICorpServiceItem } from "@shared/models/interfaces/http/ICorpServiceItem";
import { CorpServiceItemPayload } from "@shared/models/payload/corp-service-item.payload";
import { ICorpServiceItemFilter } from "@shared/models/interfaces/filters/ICorpServiceItemFilters";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";

@Injectable()
export class CorpServiceItemHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getAllServiceItemList(filters: ICorpServiceItemFilter): Observable<IDataV2<ICorpServiceItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpServiceItem>>>(`service`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getServiceItemById(serviceItemId: number): Observable<ICorpServiceItem> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpServiceItem>>(`service/${serviceItemId}`)
			.pipe(map(response => response.data));
	}

	getServiceItemUploadedRecords(filters: any, file_id: number): Observable<IDataV2<ICorpServiceItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpServiceItem>>>(`bulk_upload/service/${file_id}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	addServiceItem(payload: CorpServiceItemPayload): Observable<number> {
		return this.baseGatewayHttpService.post<IBaseV2<{id: number}>>(`service`, payload).pipe(map(response => response.data.id));
	}

	updateServiceItem(serviceItemId: number, payload: CorpServiceItemPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`service/${serviceItemId}`, payload)
			.pipe(map(response => response));
	}


  createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`service/pricing`, payload)
			.pipe(map(response => response.data));
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`service/pricing/${id}`, payload)
			.pipe(map(response => response.data));
	}
}
