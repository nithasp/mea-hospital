import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IAdmitRequestFilters } from "@shared/models/interfaces/filters/IAdmitRequestFilters";
import { IAdmissionCenterAdmitRequestPayload } from "@shared/models/payload/admission-center-admit-request.payload";
import { AdmissionCenterBookBedPayload } from "@shared/models/payload/admission-center-book-bed.payload";
import { AdmitRequestViewModel } from "@shared/models/view/admit-request.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";

import { AdmitRequestHttpService } from "../http/admit-request-http.service";
import { IBookedBed } from "@shared/models/interfaces/http/IAdmitRequest";

@Injectable()
export class AdmitRequestWrapperService {
	constructor(
		private admitRequestHttpService: AdmitRequestHttpService,
		private autocompleteService: AutocompleteService
	) {}

	getAdmitRequestList(filters: IAdmitRequestFilters = {}): Observable<IDataV2<AdmitRequestViewModel>> {
		return this.admitRequestHttpService.getAdmitRequestList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => AdmitRequestViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	getAdmitBarCode(filters: { id: number; language: number }): Observable<IBaseV2<{ pdf: any }>>{
		return this.admitRequestHttpService.getAdmitPrintBarcode(filters);
	}

	getAdmitRequestById(admitRequestID: number): Observable<AdmitRequestViewModel> {
		return this.admitRequestHttpService
			.getAdmitRequestById(admitRequestID)
			.pipe(map(response => AdmitRequestViewModel.mapFromHttpModel(response)));
	}

	cancelPatientAppointment(admitId: number, payload: { cancel_note?: string }) {
		return this.admitRequestHttpService.cancelPatientAdmission(admitId, payload);
	}

	verifyPatient(admitId: number) {
		return this.admitRequestHttpService.verifyPatient(admitId);
	}

	addAdmitRequest(payload: IAdmissionCenterAdmitRequestPayload): Observable<any> {
		return this.admitRequestHttpService.addAdmitRequest(payload);
	}

	updateAdmitRequest(id: number, payload: IAdmissionCenterAdmitRequestPayload): Observable<any> {
		return this.admitRequestHttpService.updateAdmitRequest(id, payload);
	}

	updateBookedbed(id: number, payload: AdmissionCenterBookBedPayload): Observable<IBookedBed> {
		return this.admitRequestHttpService.updateBookbed(id, payload);
	}


  printVisitSummaryReport(filters: { visitUUID: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.admitRequestHttpService.printVisitSummaryReport(filters);
	}

  printAdmitRequest(filters: { id: number, language: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.admitRequestHttpService.printAdmitRequest(filters);
	}

  printBookedBed(filters: { id: number, language: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.admitRequestHttpService.printBookedBed(filters);
	}
}
