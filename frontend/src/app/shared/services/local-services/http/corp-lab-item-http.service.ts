import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpLabItem } from "@shared/models/interfaces/http/ICorpLabItem";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { LabItemPayload } from "@shared/models/payload/corp-lab-item.payload";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";

@Injectable()
export class LabItemHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getLabItemList(filters: any): Observable<IDataV2<ICorpLabItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpLabItem>>>(`lab_item`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	addLabItem(payload: LabItemPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`lab_item`, payload).pipe(map(response => response));
	}

	updateLabItem(labItemId: number, payload: LabItemPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`lab_item/${labItemId}`, payload)
			.pipe(map(response => response));
	}

	getLabItemById(labItemId: number): Observable<ICorpLabItem> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpLabItem>>(`lab_item/${labItemId}`)
			.pipe(map(response => response.data));
	}

	labResultRecordDelete(itemID: number, recordID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`lab_result/${itemID}/${recordID}`, {})
			.pipe(map(response => response));
	}

	labResultBulkDelete(recordID: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`lab_result/${recordID}`, {})
			.pipe(map(response => response));
	}

	labResultTypeDelete(recordID: number, params: any): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<string>>(`lab_result/${recordID}/result?${params}`, {})
			.pipe(map(response => response));
	}

	getLabItemHistoryLogs(labItemID: number): Observable<IDataV2<ICorpLabItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpLabItem>>>(`lab_item/logs/${labItemID}`)
			.pipe(map(response => response.data));
	}

	getLabItemUploadedRecords(filters: any, file_id: number): Observable<IDataV2<ICorpLabItem>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpLabItem>>>(`bulk_upload/lab_item/${file_id}`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	createPricing(payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`lab_item/pricing`, payload)
			.pipe(map(response => response.data));
	}

	updatePricing(id: number, payload: CorpCatalogPricingPayload): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`lab_item/pricing/${id}`, payload)
			.pipe(map(response => response.data));
	}
}
