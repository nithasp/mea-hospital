import { Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { IMergePatientDetails, IMergePatientPayload } from "@shared/models/interfaces/http/IPatient";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class MergePatientHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	mergePatient(organizationId: string, patientId: string, payload: IMergePatientPayload): Observable<IBase<string>> {
		return this.baseHttpService.post<IBase<string>>(
			`organizations/${organizationId}/patient-merge/${patientId}`,
			payload
		);
	}

	mergePatientDetails(organizationId: string, patientId: string): Observable<IBase<IMergePatientDetails>> {
		return this.baseHttpService.get<IBase<IMergePatientDetails>>(
			`organizations/${organizationId}/patient-merge-details/${patientId}`
		);
	}

	unmergePatient(organizationId: string, patientId: string) {
		return this.baseHttpService.post(`organizations/${organizationId}/patient-unmerge/${patientId}`, {});
	}
}
