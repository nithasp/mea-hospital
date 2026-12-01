import { map } from "rxjs";

import { Injectable } from "@angular/core";
import { IMergePatientPayload } from "@shared/models/interfaces/http/IPatient";
import { MergePatientModel } from "@shared/models/view/patient.view";
import { MergePatientHttpService } from "@shared/services/local-services/http/merge-patient-http.service";

@Injectable()
export class MergePatientWrapperService {
	constructor(private mergePatientHttpService: MergePatientHttpService) {}

	mergePatient(organizationId: string, patientId: string, payload: IMergePatientPayload) {
		return this.mergePatientHttpService.mergePatient(organizationId, patientId, payload);
	}

	mergePatientDetails(organizationId: string, patientId: string) {
		return this.mergePatientHttpService.mergePatientDetails(organizationId, patientId).pipe(
			map(response => {
				const mainPatient = MergePatientModel.mapFromHttpModel(response?.data?.mainPatient);
				const subPatient = response.data.subPatients.map(item =>
					MergePatientModel.mapFromHttpModel(item?.subPatient, item.logs)
				);
				subPatient.unshift(mainPatient);
				return subPatient;
			})
		);
	}

	unmergePatient(organizationId: string, patientId: string) {
		return this.mergePatientHttpService.unmergePatient(organizationId, patientId);
	}
}
