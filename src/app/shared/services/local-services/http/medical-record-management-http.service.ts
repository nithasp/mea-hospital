import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IMedicalRecord, IMedicalRecordCardCount } from "@shared/models/interfaces/http/IMedicalRecord";
import { IPersonDetail } from "@shared/models/interfaces/http/IPersonDetail";
import { MedicalRecordMgmtRequestPayload } from "@shared/models/payload/medical-record.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class MedicalRecordManagementHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getMedicalRecordDocumentRequests(filters: ICustomFilters = {}): Observable<IPageableData<IMedicalRecord>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IMedicalRecord>>>(
				`medical-record-doc-reqs`,
				ErrorHandlerEnum.REGISTRATION_MED_RECORD_MGMT_ALL_RECORDS,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getAllPatientMedicalRecords(filters: ICustomFilters = {}): Observable<IPageableData<IPersonDetail>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IPersonDetail>>>(
				`patients-medical-record-doc-reqs`,
				ErrorHandlerEnum.REGISTRATION_MED_RECORD_MGMT_ALL_RECORDS,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getAllPatientMedicalRecordsCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`patients-medical-record-doc-reqs-count`, setFilter(filters))
			.pipe(map(response => response.data.count || 0));
	}

	getMedicalRecordDocumentRequestCardCount(filters: ICustomFilters = {}): Observable<IMedicalRecordCardCount> {
		return this.baseHttpService
			.get<IBase<IMedicalRecordCardCount>>(`medical-record-doc-card-count`)
			.pipe(map(response => response.data));
	}
	getMedicalRecordDocumentRequestCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`medical-record-doc-reqs-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 0));
	}

	getMedicalRecordDocumentReceiveRequests(filters: ICustomFilters = {}): Observable<IPageableData<IMedicalRecord>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IMedicalRecord>>>(
				`medical-record-doc-reqs`,
				ErrorHandlerEnum.REGISTRATION_MED_RECORD_MGMT_ACTIVE_REQUESTS,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getMedicalRecordDocumentRequest(id: string): Observable<IMedicalRecord> {
		return this.baseHttpService
			.get<IBase<IMedicalRecord>>(`medical-record-doc-reqs/${id}`)
			.pipe(map(response => response.data));
	}

	addMedicalRecordRequest(payload: MedicalRecordMgmtRequestPayload): Observable<IMedicalRecord> {
		return this.baseHttpService
			.post<IBase<IMedicalRecord>>(`medical-record-doc-req`, payload)
			.pipe(map(response => response.data));
	}
	updateMedicalRecordRequestStatus(
		id: string,
		payload: { medicalRecordDocReqStatus?: number }
	): Observable<IMedicalRecord> {
		return this.baseHttpService
			.patch<IBase<IMedicalRecord>>(`medical-record-doc-req/${id}/status`, payload)
			.pipe(map(response => response.data));
	}

	updateRequestDocStatus(
		patientId: string,
		payload: { medicalRecordDocStatus: number; medicalRecordDocReqFrom: number }
	): Observable<IPersonDetail> {
		return this.baseHttpService
			.patch<IBase<IPersonDetail>>(`patients/${patientId}/medical-record-doc-req/status`, payload)
			.pipe(map(response => response.data));
	}
}
