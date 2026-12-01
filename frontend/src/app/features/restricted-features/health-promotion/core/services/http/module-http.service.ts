import { map, Observable } from "rxjs";

import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { GlobalErrorHandlerService } from "@shared/services/global-services/state/global-error-handler.service";

@Injectable({
	providedIn: "root"
})
export class ModuleHttpService extends BaseHttpService {
	override baseUrl = `https://api-dev-mea-health-care.wisdomcloud.net/`;
	//override baseUrl = `https://dev-v2-api.alyssaglobal.tech/health-promotion/`;
	override urlSeparator = `v1/`;

	constructor(
		private httpClientModify: HttpClient,
		private concurrencyServiceModify: ConcurrencyService,
		private globalErrorHandlerServiceModify: GlobalErrorHandlerService
	) {
		super(httpClientModify, concurrencyServiceModify, globalErrorHandlerServiceModify);
	}

	postDocument(mimeType: string, path: string, body: any, params = new HttpParams()): Observable<Blob> {
		return this.httpClientModify
			.post(`${this.baseUrl}${this.urlSeparator}${path}`, body, {
				responseType: "blob",
				params
			})
			.pipe(map(data => new Blob([data], { type: mimeType })));
	}
}
