import { Observable, share, throwError } from "rxjs";
import { catchError, finalize, map } from "rxjs/operators";

import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { ErrorCodeMessageEnum } from "@shared/enums/error-code-message.enum";
import { currentTimeZone } from "@shared/functions/date.functions";
import { mapMutiPayloadToFormData, mapPayloadToFormData } from "@shared/functions/form.functions";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { GlobalErrorHandlerService } from "@shared/services/global-services/state/global-error-handler.service";

@Injectable({
	providedIn: "root"
})
export class BaseGatewayHttpService {
	private baseUrl = APP_SETTINGS.gateway_api_url;
	private urlVersion = APP_SETTINGS.gateway_api_v1;


	private pendingRequestMap = new Map<string, Observable<any>>();

	constructor(
		private httpClient: HttpClient,
		private concurrencyService: ConcurrencyService,
		private globalErrorHandlerService: GlobalErrorHandlerService
	) {}

	private static handleError(error: HttpErrorResponse) {
		return throwError(error);
	}

	errorHandler(error: HttpErrorResponse, key: string, uniqueKeyForConcurrency?: string) {
		if (key && error.status === 409 && error.error.error.message === ErrorCodeMessageEnum.ERROR_409_STALE_DATA) {
			this.concurrencyService.eventHandler.next({
				key,
				uniqueKeyForConcurrency
			});
		}
	}

	globalErrorHandler(error: HttpErrorResponse, key: string) {
		this.globalErrorHandlerService.setLoadingError(error, key);
	}

	get<T>(path: string, params = new HttpParams(), byPassInterceptor = true): Observable<T> {
		const req$ = this.httpClient.get<T>(`${this.baseUrl}${this.urlVersion}${path}`, { params }).pipe(share());
		return byPassInterceptor ? req$ : this.intercept(path, req$).pipe(catchError(BaseGatewayHttpService.handleError));
	}

	getV2<T>(path: string, params = new HttpParams(), byPassInterceptor = true): Observable<T> {
		const req$ = this.httpClient.get<T>(`${this.baseUrl}${path}`, { params }).pipe(share());
		return byPassInterceptor ? req$ : this.intercept(path, req$).pipe(catchError(BaseGatewayHttpService.handleError));
	}

	getWrapper<T>(path: string, key: string, params = new HttpParams(), byPassInterceptor = false): Observable<T> {
		const req$ = this.httpClient.get<T>(`${this.baseUrl}${this.urlVersion}${path}`, { params }).pipe(share());
		return byPassInterceptor
			? req$
			: this.intercept(path, req$).pipe(
					catchError(error => {
						this.globalErrorHandler(error, key);
						return throwError(error);
					})
			  );
	}

	getWrapperV2<T>(path: string, key: string, params = new HttpParams(), byPassInterceptor = false): Observable<T> {
		const req$ = this.httpClient.get<T>(`${this.baseUrl}${path}`, { params }).pipe(share());
		return byPassInterceptor
			? req$
			: this.intercept(path, req$).pipe(
					catchError(error => {
						this.globalErrorHandler(error, key);
						return throwError(error);
					})
			  );
	}

	getXlsx(path: string, params = new HttpParams()): Observable<Blob> {
		params = params.append("download-api", "true");
		return this.httpClient
			.get(`${this.baseUrl}${this.urlVersion}${path}`, {
				responseType: "blob",
				params
			})
			.pipe(
				map(data => {
					return new Blob([data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
				})
			);
	}

	postXlsx(path: string, body: any, params = new HttpParams()): Observable<Blob> {
		params = params.append("download-api", "true");
		return this.httpClient
			.post(`${this.baseUrl}${this.urlVersion}${path}`, body, {
				headers: {
					"Content-Type": "application/json",
					Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
				},
				responseType: "blob",
				params
			})
			.pipe(
				map((data: any) => {
					return new Blob([data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
				})
			);
	}

	getDocument(mimeType: string, path: string, params = new HttpParams()): Observable<Blob> {
		params = params.append("download-api", "true");
		return this.httpClient
			.get(`${this.baseUrl}${this.urlVersion}${path}`, {
				responseType: "blob",
				params
			})
			.pipe(map(data => new Blob([data], { type: mimeType })));
	}

	getPDFReport(path: string, params = new HttpParams()): Observable<any> {
		return this.httpClient
			.get(`${this.baseUrl}${this.urlVersion}${path}`, {
				responseType: "json",
				params
			})
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}

	getPDFPrint(path: string, paramsObject: any = {}): Observable<any> {
		return this.httpClient
			.post(`${this.baseUrl}${this.urlVersion}${path}`, paramsObject, {
				responseType: "json"
			})
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}

	postFile<T>(path: string, data: any, params = new HttpParams()): Observable<T> {
		params = params.append("fileUpload", "true");
		return this.httpClient
			.post<T>(`${this.baseUrl}${this.urlVersion}${path}`, mapPayloadToFormData(data), { params })
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}

	postMutiFile<T>(path: string, data: any, params = new HttpParams()): Observable<T> {
		params = params.append("fileUpload", "true");
		return this.httpClient
			.post<T>(`${path}`, mapMutiPayloadToFormData(data), { params })
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}

	postFileV2<T>(path: string, data: any, params = new HttpParams()): Observable<T> {
		params = params.append("fileUpload", "true");
		return this.httpClient
			.post<T>(`${path}`, mapPayloadToFormData(data), { params })
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}

	post<T>(path: string, data: any, params = new HttpParams()): Observable<T> {
		//this.setMetaData(data);
		return this.httpClient
			.post<T>(`${this.baseUrl}${this.urlVersion}${path}`, data, { params })
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}


	postV2<T>(path: string, data: any, params = new HttpParams()): Observable<T> {
		//this.setMetaData(data);
		return this.httpClient
			.post<T>(`${this.baseUrl}${path}`, data, { params })
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}

	postWrapper<T>(
		path: string,
		data: any,
		key: string,
		params = new HttpParams(),
		uniqueKeyForConcurrency?: string
	): Observable<T> {
		this.setMetaData(data);
		return this.httpClient.post<T>(`${this.baseUrl}${this.urlVersion}${path}`, data, { params }).pipe(
			catchError(error => {
				this.errorHandler(error, key, uniqueKeyForConcurrency);
				return throwError(error.error);
			})
		);
	}

	postDocument(mimeType: string, path: string, body: any, params = new HttpParams()): Observable<Blob> {
		return this.httpClient
			.post(`${this.baseUrl}${this.urlVersion}${path}`, body, {
				responseType: "blob",
				params
			})
			.pipe(map(data => new Blob([data], { type: mimeType })));
	}

	put<T>(path: string, data: any, params = new HttpParams()): Observable<T> {
		this.setMetaData(data);
		return this.httpClient
			.put<T>(`${this.baseUrl}${this.urlVersion}${path}`, data, { params })
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}

	putWrapper<T>(
		path: string,
		data: any,
		key: string,
		params = new HttpParams(),
		uniqueKeyForConcurrency?: string
	): Observable<T> {
		this.setMetaData(data);
		return this.httpClient.put<T>(`${this.baseUrl}${this.urlVersion}${path}`, data, { params }).pipe(
			catchError(error => {
				this.errorHandler(error, key, uniqueKeyForConcurrency);
				return throwError(error);
			})
		);
	}

	delete<T>(path: string, data: any = null): Observable<T> {
		return this.httpClient
			.delete<T>(`${this.baseUrl}${this.urlVersion}${path}`, { body: data })
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}

	deleteWrapper<T>(
		path: string,
		key: string,
		params = new HttpParams(),
		uniqueKeyForConcurrency?: string
	): Observable<T> {
		return this.httpClient.delete<T>(`${this.baseUrl}${this.urlVersion}${path}`, { params }).pipe(
			catchError(error => {
				this.errorHandler(error, key, uniqueKeyForConcurrency);
				return throwError(error);
			})
		);
	}

	patch<T>(path: string, data: any, params = new HttpParams()): Observable<T> {
		//this.setMetaData(data);
		return this.httpClient
			.patch<T>(`${this.baseUrl}${this.urlVersion}${path}`, data, { params })
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}

	patchWrapper<T>(
		path: string,
		data: any,
		key: string,
		params = new HttpParams(),
		uniqueKeyForConcurrency?: string
	): Observable<T> {
		this.setMetaData(data);
		return this.httpClient.patch<T>(`${this.baseUrl}${this.urlVersion}${path}`, data, { params }).pipe(
			catchError(error => {
				this.errorHandler(error, key, uniqueKeyForConcurrency);
				return throwError(error);
			})
		);
	}

	uploadFile<T>(
		path: string,
		data: any,
		params = new HttpParams(),
		appendTimezone: boolean = false
	): Observable<IBaseV2<T>> {
		if (appendTimezone) {
			data.append("metaData[timezone]", currentTimeZone());
		}
		return this.httpClient
			.post<IBaseV2<T>>(`${this.baseUrl}${this.urlVersion}${path}`, data, {
				params
			})
			.pipe(catchError(BaseGatewayHttpService.handleError));
	}


  postBlob(path: string,payload: any = {}, params = new HttpParams(), headers = new HttpHeaders()): Observable<Blob> {
    params = params.append("download-api", "true");
		return this.httpClient.post(`${this.baseUrl}${this.urlVersion}${path}`,  payload, {  params, headers, responseType: 'blob'});
	}

	private setMetaData(data: any) {
		if (!data) {
			return data;
		}
		data.metaData = { timezone: currentTimeZone() };
	}

	private intercept(path: string, request$: Observable<any>) {
		const pendingRequestObservable$ = this.pendingRequestMap.get(path);
		return pendingRequestObservable$ ? pendingRequestObservable$ : this.sendRequest(path, request$);
	}

	private sendRequest(path: string, request$: Observable<any>): Observable<any> {
		this.pendingRequestMap.set(path, request$);
		return request$.pipe(
			finalize(() => {
				this.pendingRequestMap.delete(path);
			})
		);
	}
}
