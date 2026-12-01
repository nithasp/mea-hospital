import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class CorpDrugInteractionHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getAllItemList(filters: any): Observable<IDataV2<any>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<any>>>(`drug_interaction`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	addItem(payload: any): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`drug_interaction`, payload)
			.pipe(map(response => response));
	}

	updateItem(id: number, payload: any): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`drug_interaction/${id}`, payload)
			.pipe(map(response => response));
	}

	getItemById(id: number): Observable<any> {
		return this.baseGatewayHttpService.get<IBaseV2<any>>(`drug_interaction/${id}`).pipe(map(response => response.data));
	}
}
