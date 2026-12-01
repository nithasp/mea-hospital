import { parseDate } from "@shared/functions/date.functions";
import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { RadiologyItemPayload } from "@shared/models/payload/corp-radiology-item.payload";
import { ICorpRadiologyItem } from "@shared/models/interfaces/http/ICorpRadiologyItem";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { ILabCategory } from "@shared/models/interfaces/http/ILabCategory";
import { IMedicalCodeParent } from "@shared/models/interfaces/http/IMedicalCodeParent";
import { IMedicalCodeChild } from "@shared/models/interfaces/http/IMedicalCodeChild";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";

@Injectable()
export class RadiologyItemHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getRadiologyItemList(filters: any): Observable<IDataV2<ICorpRadiologyItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpRadiologyItem>>>(`radiology_item`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getAllMedicalCodeParentList(filters: any): Observable<IDataV2<IMedicalCodeParent>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IMedicalCodeParent>>>(`medical_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getAllMedicalCodeChildList(filters: any): Observable<IDataV2<IMedicalCodeChild>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IMedicalCodeChild>>>(`medical_code`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	addRadiologyItem(payload: RadiologyItemPayload): Observable<number> {
		return this.baseGatewayHttpService.post<IBaseV2<{id: number}>>(`radiology_item`, payload).pipe(map(response => response.data.id));
	}

	updateRadiologyItem(radiologyItemId: number, payload: RadiologyItemPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`radiology_item/${radiologyItemId}`, payload)
			.pipe(map(response => response));
	}

	getRadiologyItemById(radiologyItemId: number): Observable<ICorpRadiologyItem> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpRadiologyItem>>(`radiology_item/${radiologyItemId}`)
			.pipe(map(response => response.data));
	}

	getRadiologyItemHistoryLogs(radiologyItemID: number): Observable<IDataV2<ICorpRadiologyItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpRadiologyItem>>>(`radiology_item/logs/${radiologyItemID}`)
			.pipe(map(response => response.data));
	}

	getRadiologyItemUploadedRecords(filters: any, file_id: number): Observable<IDataV2<ICorpRadiologyItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpRadiologyItem>>>(`bulk_upload/radiology_item/${file_id}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

  createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`radiology_item/pricing`, payload)
			.pipe(map(response => response.data));
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`radiology_item/pricing/${id}`, payload)
			.pipe(map(response => response.data));
	}
}
