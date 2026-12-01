import { BehaviorSubject, EMPTY, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { getFullName } from "@shared/functions/translation.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IPatient, IPatientCounts, IPatientSyncStatus } from "@shared/models/interfaces/http/IPatient";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";
import { PatientInfoPayload } from "@shared/models/payload/patient.payload";
import { PatientSyncPayload } from "@shared/models/payload/patient-sync.payload";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { PatientReviewHttpService } from "@shared/services/local-services/http/patient-review-http.service";

@Injectable()
export class PatientReviewWrapperService {
	cardCountUpdate$: BehaviorSubject<null> = new BehaviorSubject<null>(null);

	constructor(
		private patientHttpService: PatientHttpService,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService,
		private patientReviewHttpService: PatientReviewHttpService
	) {}

	updatePatientCardCount() {
		this.cardCountUpdate$.next(null);
	}

	getAllPatients(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<PatientViewModel>> {
		return this.patientHttpService.getAllPatients(organizationId, filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => PatientViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getPatientCount(organizationId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.patientHttpService.getPatientCount(organizationId, filters);
	}

  getAllergySeverity(filters: any){
		return this.patientReviewHttpService.getAllergySeverity(filters);
  }
}
