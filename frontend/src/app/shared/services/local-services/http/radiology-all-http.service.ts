import { Observable } from "rxjs";
import queryString from "query-string";

import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { RadiologyResponse } from "@shared/models/interfaces/http/IRadiology";

@Injectable({
	providedIn: "root"
})
export class RadiologyAllHttpService {
	private baseUrl = APP_SETTINGS.gateway_api_url;
	private prefix = APP_SETTINGS.gateway_api_v1;

	public PATH_URL: string = `${this.baseUrl}${this.prefix}radiology/`;

	constructor(private http: HttpClient) {}

	getAllPatientInvestigations(options: any): Observable<RadiologyResponse> {
		const query = queryString.stringify(options);
		const url = `${this.PATH_URL}examination/?${query}`;
		return this.http.get<RadiologyResponse>(url);
	}

	RadiologyAllCheckIn(exim_id: any[]): Observable<any> {
		const url = `${this.PATH_URL}examination/check-in`;
		return this.http.post(url, { examination_ids: exim_id });
	}

	getOrderDetail(id: string, options: any): Observable<any> {
		const query = queryString.stringify(options);
		const url = `${this.PATH_URL}examination/${id}?${query}`;
		return this.http.get(url);
	}

	CheckInWorkflow(exam_detail_ids: any[]): Observable<any> {
		const url = `${this.PATH_URL}examination/send-ris`;
		return this.http.post(url, { exam_detail_ids: exam_detail_ids });
	}

	patchManualStatus(examinationId: string, itemId: string): Observable<any> {
		const url = `${this.PATH_URL}examination/${examinationId}/item/${itemId}/status`;
		return this.http.patch(url, { status: "MANUAL_IN_PROGRESS" });
	}

	patchOrderStatus(examinationId: string, itemId: string, data?: any): Observable<any> {
		const url = `${this.PATH_URL}examination/${examinationId}/item/${itemId}/status`;
		return this.http.patch(url, data);
	}

	getOrderReportDetail(id: string, options?: any): Observable<any> {
		const query = queryString.stringify(options);
		const url = `${this.PATH_URL}examination/${id}/report?${query}`;
		return this.http.get(url);
	}

	getOrderReport(examId: string, detailId: string, reportId: any): Observable<any> {
		const url = `${this.PATH_URL}examination/${examId}/item/${detailId}/report/${reportId}`;
		return this.http.get(url);
	}

	postOrderResult(examinationId: string, itemId: string, data: any): Observable<any> {
		const url = `${this.PATH_URL}examination/${examinationId}/item/${itemId}/report`;
		return this.http.post(url, data);
	}

	cancelOrder(examinationId: number, itemId: number, reason: string): Observable<any> {
		const url = `${this.PATH_URL}examination/${examinationId}/item/${itemId}`;
		return this.http.delete(url, {
			body: { reason: reason }
		});
	}

	getRadiologyPDFPrintByExamId(examinationId: string): Observable<any> {
		const url = `${this.PATH_URL}print/request/${examinationId}`;
		return this.http.get(url);
	}

	getRadiologyPDFPrintByDetailId(examinationId: string, detailId: any, lang: string): Observable<any> {
		const url = `${this.PATH_URL}print/request/${examinationId}/detail/${detailId}?lang=${lang}`;
		return this.http.get(url);
	}

	uploadOrderFilesImage(formData: FormData): Promise<Response> {
		const url = `${this.PATH_URL}examination/result/upload-file`;
		return fetch(url, {
			method: "POST",
			body: formData
		});
	}

	getDepartments(): Observable<any> {
		console.log("getDepartments");
		const url = `${this.PATH_URL}examination/filters/department`;
		return this.http.get<any>(url);
	}

	getPayerType(): Observable<any> {
		const url = `${this.PATH_URL}examination/filters/payer-type`;
		return this.http.get<any>(url);
	}

	getModality(examination_id?: any): Observable<any> {
		const query = queryString.stringify(examination_id);
		const url = `${this.PATH_URL}examination/filters/radiology-modality?${query}`;
		return this.http.get<any>(url);
	}

	getPrintReportPdf(examId: string): Observable<any> {
		const url = `${this.PATH_URL}print/report/${examId}`;
		return this.http.get(url, { responseType: "json" });
	}

	getPrintReportPdfDetail(examId: string, examDetailId: string, lang: string): Observable<any> {
		const url = `${this.PATH_URL}print/report/${examId}/detail/${examDetailId}?lang=${lang}`;
		return this.http.get(url, { responseType: "json" });
	}

	getReportResults(examinationId: string, detailId: any): Observable<any> {
		const url = `${this.PATH_URL}examination/${examinationId}/item/${detailId}/report`;
		return this.http.get(url);
	}

	getOrderInfo(examinationId: string, detailId: any) {
		const url = `${this.PATH_URL}examination/${examinationId}/item/${detailId}`;
		return this.http.get(url);
	}
}
