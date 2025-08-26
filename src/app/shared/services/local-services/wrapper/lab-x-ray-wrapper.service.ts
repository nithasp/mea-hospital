import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";

import { LabAllHttpService } from "../http/lab-all-http.service";
import { LabXRayService } from "../http/lab-x-ray.service";
import { RadiologyAllHttpService } from "../http/radiology-all-http.service";

@Injectable()
export class LabXRayWrapperService {
	constructor(
		private labxrayService: LabXRayService,
		private labHttpService: LabAllHttpService,
		private radioHttpService: RadiologyAllHttpService
	) {}

	// Get Order Report
	getOrderReport(filters: any, patientUUID: any): Observable<any> {
		return this.labxrayService.getOrderReport(filters, patientUUID).pipe(map(response => response));
	}

	getRadiologyCompare(radiologyItemId: any, patientUUID: any): Observable<any> {
		return this.labxrayService.getRadiologyCompare(radiologyItemId, patientUUID);
	}

	//lab_item_id
	getLabCompare(labItemId: any, patientUUID: any): Observable<any> {
		return this.labxrayService.getLabCompare(labItemId, patientUUID);
	}

	//lab_item_id
	getCompareResultsExcel(itemId: any, patientUUID: any, type: "lab" | "radiology"): Observable<any> {
		return this.labxrayService.getCompareResultsExcel(itemId, patientUUID, type);
	}

	getLabCharts(labItemId: any, patientUUID: any): Observable<any> {
		return this.labxrayService.getLabCharts(labItemId, patientUUID);
	}

	// Lab
	getReportLabHistory(examinationId: string, detailId: any): Observable<any> {
		return this.labHttpService.getLabReportHistory(examinationId, detailId);
	}

	getLabResultByReportId(examinationId: string, detailId: any, reportId: any): Observable<any> {
		return this.labHttpService.getLabResultByReportId(examinationId, detailId, reportId);
	}

	getLabCompareResultByItemId(examinationId: string, detailId: any): Observable<any> {
		return this.labHttpService.getLabReportResults(examinationId, detailId);
	}

	getReportXRayHistory(examinationId: string, detailId: any): Observable<any> {
		return this.radioHttpService.getReportResults(examinationId, detailId);
	}

	//getOrderReport

	getXRayResultByReportId(examinationId: string, detailId: any, reportId: any): Observable<any> {
		return this.radioHttpService.getOrderReport(examinationId, detailId, reportId);
	}

	getXrayDetailId(examinationId: string, detailId: any): Observable<any> {
		return this.radioHttpService.getOrderInfo(examinationId, detailId);
	}

	///lab/print/request/order-no

	getLabRequestByorderNo(order_no: number[]): Observable<any> {
		return this.labxrayService.getLabRequestByOrderNo(order_no);
	}

	//radiology/print/request/order-no
	getRadioRequestByorderNo(order_no: number[]): Observable<any> {
		return this.labxrayService.getRadioRequestByOrderNo(order_no);
	}

	//getRadiologyPDFPrintByDetailId
}
