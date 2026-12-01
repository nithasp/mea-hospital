import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICorpLabGroup } from "@shared/models/interfaces/http/ICorpLabGroup";

import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { CropLabGroupPayload } from "@shared/models/payload/crop-lab-group";
import { CorpCatalogPricingPayload } from "@shared/models/payload/corp-catalog-pricing.payload";

@Injectable()
export class LabGroupHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getLabGroupList(filters: any): Observable<IDataV2<ICorpLabGroup>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpLabGroup>>>(`lab_group`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	addLabGroup(payload: CropLabGroupPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`lab_group`, payload).pipe(map(response => response));
	}

	updateLabGroup(labGroupId: String, payload: CropLabGroupPayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`lab_group/${labGroupId}`, payload)
			.pipe(map(response => response));
	}

	getLabGroupById(labGroupId: string): Observable<ICorpLabGroup> {
		return this.baseGatewayHttpService
			.get<IBaseV2<ICorpLabGroup>>(`lab_group/${labGroupId}`)
			.pipe(map(response => response.data));
	}

	getLabGroupHistoryLogs(labGroupId: number): Observable<IDataV2<ICorpLabGroup>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpLabGroup>>>(`lab_group/logs/${labGroupId}`)
			.pipe(map(response => response.data));
	}

	getLabGroupUploadedRecords(filters: any, file_id: number): Observable<IDataV2<ICorpLabGroup>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<ICorpLabGroup>>>(`bulk_upload/lab_group/${file_id}`, setFilter(filters))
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
