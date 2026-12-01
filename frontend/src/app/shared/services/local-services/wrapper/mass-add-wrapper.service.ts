import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IMassBatchDetails } from "@shared/models/interfaces/http/IMassAdd";
import { MassAddPayload } from "@shared/models/payload/mass-add.payload";
import { MassAddHttpService } from "@shared/services/local-services/http/mass-add-http.service";
import { MassVisitAddPayload } from "@shared/models/payload/appointment.payload";

@Injectable()
export class MassAddWrapperService {
	constructor(private massAddHttpService: MassAddHttpService) {}

	addPatientBatchList(organizationId: string, payload: MassAddPayload): Observable<IMassBatchDetails> {
		return this.massAddHttpService.addBatchPatient(organizationId, payload).pipe(map(response => response?.data));
	}

	getMassBatchDetails(batchId: string): Observable<IMassBatchDetails> {
		return this.massAddHttpService.getMassBatchDetails(batchId).pipe(map(response => response?.data));
	}

	creatMassPatientVisit(organizationId: string, batchId: string, payload: { items: MassVisitAddPayload[] }): Observable<IMassBatchDetails> {
		return this.massAddHttpService
			.creatMassPatientVisit(organizationId, batchId, payload)
			.pipe(map(response => response?.data));
	}
}
