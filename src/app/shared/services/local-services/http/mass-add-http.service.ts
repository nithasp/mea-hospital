import { Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { IMassBatchDetails } from "@shared/models/interfaces/http/IMassAdd";
import { MassAddPayload } from "@shared/models/payload/mass-add.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { MassVisitAddPayload } from "@shared/models/payload/appointment.payload";

@Injectable()
export class MassAddHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	addBatchPatient(organizationId: string, payload: MassAddPayload): Observable<IBase<IMassBatchDetails>> {
		return this.baseHttpService.post<IBase<IMassBatchDetails>>(
			`organizations/${organizationId}/patient-batches/patients`,
			payload
		);
	}

	getMassBatchDetails(batchId: string): Observable<IBase<IMassBatchDetails>> {
		return this.baseHttpService.get<IBase<IMassBatchDetails>>(`patient-batches/${batchId}`);
	}

	creatMassPatientVisit(organizationId: string, batchId: string, payload: { items: MassVisitAddPayload[] }): Observable<IBase<IMassBatchDetails>> {
		return this.baseHttpService.post<IBase<IMassBatchDetails>>(
			`organizations/${organizationId}/patient-batches/${batchId}/visits`,
			payload
		);
	}
}
