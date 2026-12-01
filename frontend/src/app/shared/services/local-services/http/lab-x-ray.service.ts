import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class LabXRayService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getOrderReport(options: any, patientUUID: any): Observable<any> {
		return this.baseGatewayHttpService
			.get<any>(`order-report/${patientUUID}`, options)
			.pipe(map(response => response.data));
	}

	getRadiologyCompare(radiologyItemId: any, patientUUID: any): Observable<any> {
		return this.baseGatewayHttpService
			.get<any>(`order-report/radiology/${patientUUID}/radiology-item/${radiologyItemId}`)
			.pipe(map(response => response.data));
	}

	getLabCompare(labItemId: any, patientUUID: any): Observable<any> {
		return this.baseGatewayHttpService
			.get<any>(`order-report/lab/${patientUUID}/lab-item/${labItemId}`)
			.pipe(map(response => response.data));
	}


	getCompareResultsExcel(itemId: any, patientUUID: any, type: "lab" | "radiology"): Observable<any> {
		return this.baseGatewayHttpService
			.getDocument("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", `order-report/${type}/${patientUUID}/${type}-item/${itemId}/excel`);
	}

	// item_id ==> report item_id
	getLabCharts(labItemId: any, patientUUID: any): Observable<any> {
		return this.baseGatewayHttpService
			.get<any>(`order-report/lab/${patientUUID}/lab-item/${labItemId}/charts`)
			.pipe(map(response => response.data));
	}

	getLabRequestByOrderNo(orderNos: number[]): Observable<any> {
		const payload = {
			order_no: orderNos
		};
		return this.baseGatewayHttpService.post(`lab/print/request/order-no`, payload).pipe(map(response => response));
	}

	getRadioRequestByOrderNo(orderNos: number[]): Observable<any> {
		const payload = {
			order_no: orderNos
		};
		return this.baseGatewayHttpService
			.post(`radiology/print/request/order-no`, payload)
			.pipe(map(response => response));
	}
}
