import { Observable, filter } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { ICorpSupplyItem } from "@shared/models/interfaces/http/ICorpSupplyItem";
import { CorpSupplyItemPayload } from "@shared/models/payload/corp-supply-item.payload";
import { ICorpAccountCode } from "@shared/models/interfaces/http/ICorpAccountCode";
import { ICategory, ISubCategory } from "@shared/models/interfaces/http/ICategory";
import { IUnit } from "@shared/models/interfaces/http/IUnit";
import { ITmt } from "@shared/models/interfaces/http/ITmt";
import { ISupplyType } from "@shared/models/interfaces/http/ISupplyType";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";

@Injectable()
export class CorpSupplyItemHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getAllSupplyItemList(filters: any): Observable<IDataV2<ICorpSupplyItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpSupplyItem>>>(`supply`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSupplyItemById(supplyItemId: number): Observable<ICorpSupplyItem> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpSupplyItem>>(`supply/${supplyItemId}`)
			.pipe(map(response => response.data));
	}

	addSupplyItem(payload: CorpSupplyItemPayload): Observable<number> {
		return this.baseGatewayHttpService.post<IBaseV2<{id: number}>>(`supply`, payload).pipe(map(response => response.data.id));
	}

	updateSupplyItem(supplyItemId: number, payload: CorpSupplyItemPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`supply/${supplyItemId}`, payload)
			.pipe(map(response => response));
	}

	getSupplyItemUploadedRecords(filters: any, file_id: number): Observable<IDataV2<ICorpSupplyItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpSupplyItem>>>(`bulk_upload/supply_catalog/${file_id}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	geAccountCode(filters: any): Observable<IDataV2<ICorpAccountCode>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpAccountCode>>>(`account_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getLabCategroy(filters: any): Observable<IDataV2<ICategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICategory>>>(`category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getLabSubCategroy(filters: any): Observable<IDataV2<ISubCategory>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ISubCategory>>>(`sub_category`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getSupplyType(filter: any): Observable<IBaseV2<ISupplyType[]>> {
		return this.baseGatewayHttpService.get<any>(`supply/type`, setFilter(filter)).pipe(map(response => response));
	}

	getUnit(filters: any): Observable<IDataV2<IUnit>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IUnit>>>(`unit`, setFilter(filters))
			.pipe(map(response => response.data));
	}
	getTmt(filter: any): Observable<IDataV2<ITmt>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ITmt>>>(`tmt`, setFilter(filter))
			.pipe(map(response => response.data));
	}

  createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`supply/pricing`, payload)
			.pipe(map(response => response.data));
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`supply/pricing/${id}`, payload)
			.pipe(map(response => response.data));
	}
}
