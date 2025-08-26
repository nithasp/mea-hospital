import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IORRequest } from "@shared/models/interfaces/http/IORRequest";
import { ORRequestPayload } from "@shared/models/payload/or-request.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class OrRequestHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getAllORReviewList(filters: any): Observable<any> {
		return this.baseGatewayHttpService.post<any>(`or_request/or_review`, filters).pipe(map(response => response.data));
	}

	createORRequestSameVisit(payload: ORRequestPayload): Observable<IORRequest> {
		return this.baseGatewayHttpService.post<IORRequest>(`or_request`, payload).pipe(map(response => response));
	}

	deleteORequest(id: string) {
		return this.baseGatewayHttpService.delete<string>(`or_request/${id}`).pipe(map(response => response));
	}

	updateORRequestSameVisit(id: number, payload: ORRequestPayload): Observable<string> {
		return this.baseGatewayHttpService.patch<string>(`or_request/${id}`, payload).pipe(map(response => response));
	}

	getORFormCategories(filters: ICommonORFiltersV2) {
		return this.baseGatewayHttpService.get(`category`, setFilter(filters)).pipe(map((response: any) => response.data));
	}

	getORFormSubCategories(filters: ICommonORFiltersV2) {
		return this.baseGatewayHttpService
			.get(`sub_category`, setFilter(filters))
			.pipe(map((response: any) => response.data));
	}

	printOrRequest(filters: { id: number; th_lang: boolean }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(
			`patient_order/or_request_form/print/${filters.id}`,
			setFilter(filters)
		);
	}
}
