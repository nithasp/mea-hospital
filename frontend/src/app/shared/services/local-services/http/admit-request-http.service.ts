import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IAdmitRequestFilters } from "@shared/models/interfaces/filters/IAdmitRequestFilters";
import { IAdmitRequest, IBookedBed } from "@shared/models/interfaces/http/IAdmitRequest";
import { IAdmissionCenterAdmitRequestPayload } from "@shared/models/payload/admission-center-admit-request.payload";
import { AdmissionCenterBookBedPayload } from "@shared/models/payload/admission-center-book-bed.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { setFilter } from "@shared/functions";

@Injectable()
export class AdmitRequestHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getAdmitRequestList(filters: IAdmitRequestFilters = {}): Observable<IDataV2<IAdmitRequest>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IAdmitRequest>>>(`admission/list`, filters)
			.pipe(map(response => response.data));
	}

	getAdmitRequestById(admitRequestID: number): Observable<IAdmitRequest> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IAdmitRequest>>(`admission/${admitRequestID}`)
			.pipe(map(response => response.data));
	}

	getAdmitPrintBarcode(filters: { id: number; language: number }): Observable<IBaseV2<{ pdf: any }>>  {
		return this.baseGatewayHttpService.
		getPDFReport(`admission/print`, setFilter(filters));
	}

	cancelPatientAdmission(admitId: number, payload: { cancel_note?: string }): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`admission/cancel/${admitId}`, payload);
	}

	verifyPatient(admitId: number): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService.patch<IBaseV2<string>>(`admission/verify/${admitId}`, {});
	}

	addAdmitRequest(payload: IAdmissionCenterAdmitRequestPayload): Observable<string> {
		return this.baseGatewayHttpService.post<IBaseV2<string>>(`admission`, payload).pipe(map(response => response.data));
	}

	updateAdmitRequest(id: number, payload: IAdmissionCenterAdmitRequestPayload) {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`admission/${id}`, payload)
			.pipe(map(response => response.data));
	}

  updateBookbed(id: number, payload: AdmissionCenterBookBedPayload): Observable<IBookedBed> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<IBookedBed>>(`admission/book-bed/${id}`, payload)
			.pipe(map(response => response.data));
	}

  printVisitSummaryReport(filters: { visitUUID: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(`patient_order/visitsummary/print`, setFilter(filters));
	}

  printAdmitRequest(filters: { id: number, language: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(`admission/print/admit-request`, setFilter(filters));
	}

  printBookedBed(filters: { id: number, language: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(`admission/print/book-bed`, setFilter(filters));
	}
}
