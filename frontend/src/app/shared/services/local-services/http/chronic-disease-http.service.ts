import { Injectable } from "@angular/core";
import { Observable, map, of } from "rxjs";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { setFilter } from "@shared/functions/form.functions";
import { IChronicDiseaseMaster } from "@shared/models/interfaces/http/IChronicDiseaseMaster";
import { ChronicDiseaseMasterPayload } from "@shared/models/payload/chronic-disease-master.payload";

@Injectable({
	providedIn: "root"
})
export class ChronicDiseaseService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getChronicDiseaseList(filters: any): Observable<IDataV2<IChronicDiseaseMaster>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IChronicDiseaseMaster>>>(`chronic_disease`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	updateChronicDisease(
		chronicDiseaseId: number,
		payload: ChronicDiseaseMasterPayload
	): Observable<ChronicDiseaseMasterPayload> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IChronicDiseaseMaster>>(`chronic_disease/${chronicDiseaseId}`, payload)
			.pipe(map(response => response.data));
	}

	addChronicDisease(payload: ChronicDiseaseMasterPayload): Observable<ChronicDiseaseMasterPayload> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IChronicDiseaseMaster>>(`chronic_disease`, payload)
			.pipe(map(response => response.data));
	}
}
