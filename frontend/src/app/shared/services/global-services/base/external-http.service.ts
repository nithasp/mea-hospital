import { Observable, throwError } from "rxjs";
import { catchError } from "rxjs/operators";

import { HttpBackend, HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({
	providedIn: "root"
})
export class ExternalHttpService {
	constructor(private httpClient: HttpClient, private httpBackend: HttpBackend) {
		this.httpClient = new HttpClient(httpBackend);
	}

	private static handleError(error: HttpErrorResponse) {
		return throwError(error);
	}

	post<T>(path: string, data: any, params = new HttpParams()): Observable<T> {
		return this.httpClient.post<T>(`${path}`, data, { params }).pipe(catchError(ExternalHttpService.handleError));
	}

  getBlob(path: string, params = new HttpParams(), headers = new HttpHeaders()): Observable<Blob> {
		return this.httpClient.get(`${path}`, {  params, headers, responseType: 'blob'}).pipe(catchError(ExternalHttpService.handleError));
	}

  get<T>(path: string, params = new HttpParams(), headers = new HttpHeaders()): Observable<T> {
		return this.httpClient.get<T>(`${path}`, { params, headers }).pipe(catchError(ExternalHttpService.handleError));
	}
}
