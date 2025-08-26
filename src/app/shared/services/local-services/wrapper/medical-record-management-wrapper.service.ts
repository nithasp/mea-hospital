import { BehaviorSubject, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IMedicalRecordCardCount } from "@shared/models/interfaces/http/IMedicalRecord";
import { IPersonDetail } from "@shared/models/interfaces/http/IPersonDetail";
import { MedicalRecordMgmtRequestPayload } from "@shared/models/payload/medical-record.payload";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { PersonMinified } from "@shared/models/view/person.view";
import { MedicalRecordManagementHttpService } from "@shared/services/local-services/http/medical-record-management-http.service";

@Injectable()
export class MedicalRecordManagementWrapperService {
	cardCountUpdate$: BehaviorSubject<null> = new BehaviorSubject<null>(null);
	constructor(private medicalRecordManagementHttpService: MedicalRecordManagementHttpService) {}

	updateMedRecordCardCount() {
		this.cardCountUpdate$.next(null);
	}

	getMedicalRecordDocumentRequests(filters: ICustomFilters = {}): Observable<IPageableData<MedicalRecordViewModel>> {
		return this.medicalRecordManagementHttpService.getMedicalRecordDocumentRequests(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => MedicalRecordViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}
	getAllPatientMedicalRecords(filters: ICustomFilters = {}): Observable<IPageableData<PersonMinified>> {
		return this.medicalRecordManagementHttpService.getAllPatientMedicalRecords(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => PersonMinified.mapFromPersonDetail(item));
				return { items: data, ...pagination };
			})
		);
	}
	getAllPatientMedicalRecordsCount(filters: ICustomFilters = {}): Observable<number> {
		return this.medicalRecordManagementHttpService.getAllPatientMedicalRecordsCount(filters);
	}

	getMedicalRecordDocumentRequestCount(filters: ICustomFilters = {}): Observable<number> {
		return this.medicalRecordManagementHttpService.getMedicalRecordDocumentRequestCount(filters);
	}
	getMedicalRecordDocumentRequestCardCount(filters: ICustomFilters = {}): Observable<IMedicalRecordCardCount> {
		return this.medicalRecordManagementHttpService.getMedicalRecordDocumentRequestCardCount(filters);
	}

	getMedicalRecordDocumentReceiveRequests(
		filters: ICustomFilters = {}
	): Observable<IPageableData<MedicalRecordViewModel>> {
		return this.medicalRecordManagementHttpService.getMedicalRecordDocumentReceiveRequests(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => MedicalRecordViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getMedicalRecordDocumentRequest(id: string): Observable<MedicalRecordViewModel> {
		return this.medicalRecordManagementHttpService
			.getMedicalRecordDocumentRequest(id)
			.pipe(map(response => MedicalRecordViewModel.mapFromHttpModel(response)));
	}

	addMedicalRecordRequest(payload: MedicalRecordMgmtRequestPayload): Observable<MedicalRecordViewModel> {
		return this.medicalRecordManagementHttpService
			.addMedicalRecordRequest(payload)
			.pipe(map(response => MedicalRecordViewModel.mapFromHttpModel(response)));
	}

	updateMedicalRecordRequestStatus(
		id: string,
		payload: { medicalRecordDocReqStatus?: number }
	): Observable<MedicalRecordViewModel> {
		return this.medicalRecordManagementHttpService
			.updateMedicalRecordRequestStatus(id, payload)
			.pipe(map(response => MedicalRecordViewModel.mapFromHttpModel(response)));
	}

	updateRequestDocStatus(
		patientId: string,
		payload: { medicalRecordDocStatus: number; medicalRecordDocReqFrom: number }
	): Observable<IPersonDetail> {
		return this.medicalRecordManagementHttpService.updateRequestDocStatus(patientId, payload);
	}
}
