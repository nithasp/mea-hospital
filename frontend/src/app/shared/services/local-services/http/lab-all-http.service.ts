import { Observable } from "rxjs";
import queryString from "query-string";

import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { LabResponse } from "@shared/models/interfaces/http/ILab";

interface filers {
	status?: string;
}

@Injectable({
	providedIn: "root"
})
export class LabAllHttpService {
	private baseUrl = APP_SETTINGS.api_url; // https://dev-v2-be.alyssaglobal.tech
	private nodeAPiPrefix = APP_SETTINGS.node_api_prefix;

	public BASE_URL: string = `${this.baseUrl}${this.nodeAPiPrefix}lab/`;

	constructor(private http: HttpClient) {}

	getAllPatientInvestigations(options: filers): Observable<LabResponse> {
		const query = queryString.stringify(options);
		const url = `${this.BASE_URL}examination/?${query}`;
		return this.http.get<LabResponse>(url);
	}

	getDepartments(): Observable<any> {
		const url = `${this.BASE_URL}examination/filters/department`;
		return this.http.get<any>(url);
	}

	getPayerType(): Observable<any> {
		const url = `${this.BASE_URL}examination/filters/payer-type`;
		return this.http.get<any>(url);
	}

	getLabClassType(examination_id?: any): Observable<any> {
		const query = queryString.stringify(examination_id);
		const url = `${this.BASE_URL}examination/filters/lab-class?${query}`;
		return this.http.get<any>(url);
	}

	LabCheckIn(examination_ids: any): Observable<any> {
		const url = `${this.BASE_URL}examination/check-in`;
		return this.http.post(url, { examination_ids }, {});
	}

	PostSendToLIS(exam_detail_ids: any[]): Observable<any> {
		const url = `${this.BASE_URL}examination/send-lis`;
		return this.http.post(url, { exam_detail_ids: exam_detail_ids });
	}

	getOrderDetailById(id: string, options?: any): Observable<any> {
		const query = queryString.stringify(options);
		const url = `${this.BASE_URL}examination/${id}?${query}`;
		return this.http.get(url);
	}

	patchOrderStatus(examinationId: string, itemId: string, data?: any): Observable<any> {
		const url = `${this.BASE_URL}examination/${examinationId}/item/${itemId}/status`;
		return this.http.patch(url, data);
	}

	cancelOrderById(examinationId: number, itemId: number, reason: string): Observable<any> {
		const url = `${this.BASE_URL}examination/${examinationId}/item/${itemId}`;
		return this.http.delete(url, {
			body: { reason: reason }
		});
	}

	getOrderReportDetailById(id: string, options: any): Observable<any> {
		const query = queryString.stringify(options);
		const url = `${this.BASE_URL}examination/${id}/report?${query}`;
		return this.http.get(url);
	}

	getLabResultByReportId(examinationId: string, itemId: string, reportId: any): Observable<any> {
		const url = `${this.BASE_URL}examination/${examinationId}/item/${itemId}/report/${reportId}`;
		return this.http.get(url);
	}

	getLabResultBySelectedDate(examinationId: string, detailId: any): Observable<any> {
		const url = `${this.BASE_URL}examination/${examinationId}/item/${detailId}/report`;
		return this.http.get(url);
	}

	getLabPDFPrintByExamId(examinationId: string): Observable<any> {
		const url = `${this.BASE_URL}print/request/${examinationId}`;
		return this.http.get(url);
	}

	getLabPDFPrintByDetailId(examinationId: string, detailId: any, lang: string): Observable<any> {
		const url = `${this.BASE_URL}print/request/${examinationId}/detail/${detailId}?lang=${lang}`;
		return this.http.get(url);
	}

	getLabReportPDFPrintByExamId(examinationId: string): Observable<any> {
		const url = `${this.BASE_URL}print/report/${examinationId}`;
		return this.http.get(url);
	}

	getLabReportPDFPrintByDetailId(examinationId: string, detailId: any, lang: string): Observable<any> {
		const url = `${this.BASE_URL}print/report/${examinationId}/detail/${detailId}?lang=${lang}`;
		return this.http.get(url);
	}

	getLabReportResults(examinationId: string, detailId: any): Observable<any> {
		const url = `${this.BASE_URL}examination/${examinationId}/item/${detailId}/report`;
		return this.http.get(url);
	}

	getLabReportHistory(examinationId: string, detailId: any): Observable<any> {
		const url = `${this.BASE_URL}examination/${examinationId}/item/${detailId}/report-history`;
		return this.http.get(url);
	}

	postLabResult(examId: any, detailId: any, params: any): Observable<any> {
		const url = `${this.BASE_URL}examination/${examId}/item/${detailId}/report`;
		return this.http.post(url, params);
	}

	getOrderResult(examinationId: string, itemId: string): Observable<any> {
		const url = `${this.BASE_URL}examination/${examinationId}/item/${itemId}/result`;
		return this.http.get(url);
	}

	postOrderResult(examinationId: string, itemId: string, data: any): Observable<any> {
		const url = `${this.BASE_URL}examination/${examinationId}/item/${itemId}/result`;
		return this.http.post(url, data);
	}

	uploadOrderFilesImage(formData: FormData): Promise<Response> {
		const url = `${this.BASE_URL}examination/result/upload-file`;
		return fetch(url, {
			method: "POST",
			body: formData
		});
	}

	getPrintRequestPdf(id: string): Observable<any> {
		const url = `${this.baseUrl}${this.nodeAPiPrefix}lab/print/request/${id}`;
		return this.http.get(url, { responseType: "json" });
	}

	getStickerInfo(examId: number, examDetailId?: number): Observable<any> {
		let url = `${this.BASE_URL}print/sticker?exam_id=${examId}`;
		if (examDetailId) url += `&exam_detail_id=${examDetailId}`;
		return this.http.get(url, { responseType: "json" });
	}

	getStickerInfoByExamIds(examIds: number[]): Observable<any> {
		const query = examIds.map(exam_id => `exam_id=${exam_id}`).join("&");
		let url = `${this.BASE_URL}print/sticker?${query}`;
		return this.http.get(url, { responseType: "json" });
	}

	getLabHistory(patientUUID: string, params: any): Observable<any> {
		const url = `${this.BASE_URL}report/patient/${patientUUID}`;
		return this.http.get(url, { params });
	}
}
