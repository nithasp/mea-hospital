import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpMedicalPackageItem } from "@shared/models/interfaces/http/ICorpMedicalPackageItem";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";
import { CorpMedicalPackageItemPayload } from "@shared/models/payload/corp-medical-package-item.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { Observable, map } from "rxjs";

@Injectable()
export class CorpMedicalPackageItemHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

  getAllMedicalPackageItemList(filters: any): Observable<IDataV2<ICorpMedicalPackageItem>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<ICorpMedicalPackageItem>>>(`medical-package/list`, (filters))
			.pipe(map(response => response.data));
	}

  getMedicalPackageItemById(packageItemId: number): Observable<ICorpMedicalPackageItem> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpMedicalPackageItem>>(`medical-package/${packageItemId}`)
			.pipe(map(response => response.data));
	}

  addMedicalPackageItem(payload: any): Observable<number> {
		return this.baseGatewayHttpService.patch<IBaseV2<{id: number}>>(`medical-package`, payload).pipe(map(response => response.data.id));
	}

	updateMedicalPackageItem(packageItemId: number, payload: any): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`medical-package`, payload)
			.pipe(map(response => response));
	}

  createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`medical-package/package-pricing`, payload)
			.pipe(map(response => response.data));
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`medical-package/get-price/${id}`, payload)
			.pipe(map(response => response.data));
	}

}
