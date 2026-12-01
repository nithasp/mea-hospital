import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { PatientAddictionPayload } from "@shared/models/payload/patient-addiction.payload";
import { PatientAllergyPayload } from "@shared/models/payload/patient-allergy.payload";
import { PatientChronicDiseasePayload } from "@shared/models/payload/patient-chronic-disease.payload";
import { PatientPregnancyPayload } from "@shared/models/payload/patient-pregnancy.payload";
import { PatientSurgeryHistoryPayload } from "@shared/models/payload/patient-surgery-history.payload";
import { PatientVaccinationPayload } from "@shared/models/payload/patient-vaccination.payload";
import { ChronicDiseaseViewModel } from "@shared/models/view/chronic-disease.view";
import { PatientAddictionView } from "@shared/models/view/patient-addiction-view";
import { PatientFamilyHistoryViewModel } from "@shared/models/view/patient-family-history.view";
import { AllergyViewModel } from "@shared/models/view/patient-health-status.view";
import { PatientPregnancyViewModel } from "@shared/models/view/patient-pregnancy.view";
import { PatientSurgeryHistoryView } from "@shared/models/view/patient-surgery-history-view";
import { PatientVaccinationView } from "@shared/models/view/patient-vaccination-view";
import { PatientHealthStatusHttpService } from "@shared/services/local-services/http/patient-health-status-http.service";

import { FamilyHistoryDetails } from "../../../../features/restricted-features/opd/opd-patient/opd-patient-list/patient-medical-details-dialog/patient-family-history-form/patient-family-history-form.component";

@Injectable()
export class PatientHealthStatusWrapperService {
	constructor(private patientHealthStatusHttpService: PatientHealthStatusHttpService) {}

	getPatientAllergy(patientId: string): Observable<IPageableData<AllergyViewModel>> {
		return this.patientHealthStatusHttpService.getPatientAllergy(patientId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => AllergyViewModel.mapFormViewModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getPatientPregnancyDetails(patientId: string): Observable<IPageableData<PatientPregnancyViewModel>> {
		return this.patientHealthStatusHttpService
			.getPatientPregnancy(patientId)
			.pipe(map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => PatientPregnancyViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			}));
	}

	/*	getPatientChronicDisease(patientId: string): Observable<IPageableData<ChronicDiseaseViewModel>> {
		return this.patientHealthStatusHttpService.getPatientChronicDisease(patientId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => ChronicDiseaseViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}*/

	getPatientPastHistory(patientId: string): Observable<IPageableData<ChronicDiseaseViewModel>> {
		return this.patientHealthStatusHttpService.getPatientPastHistory(patientId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => ChronicDiseaseViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getFamilyHistory(patientId: string): Observable<PatientFamilyHistoryViewModel> {
		return this.patientHealthStatusHttpService
			.getFamilyHistory(patientId)
			.pipe(map(response => PatientFamilyHistoryViewModel.mapFromHttpModel(response)));
	}

	getSurgeryHistory(patientId: string): Observable<IPageableData<PatientSurgeryHistoryView>> {
		return this.patientHealthStatusHttpService.getSurgeryHistory(patientId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => PatientSurgeryHistoryView.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getPatientVaccination(patientId: string): Observable<IPageableData<PatientVaccinationView>> {
		return this.patientHealthStatusHttpService.getPatientVaccination(patientId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => PatientVaccinationView.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getPatientAddiction(patientId: string): Observable<IPageableData<PatientAddictionView>> {
		return this.patientHealthStatusHttpService.getPatientAddiction(patientId).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => PatientAddictionView.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	addPatientAllergy(patientId: string, payload: PatientAllergyPayload): Observable<boolean> {
		return this.patientHealthStatusHttpService.addPatientAllergy(patientId, payload);
	}

	addPatientPregnancy(patientId: string, payload: PatientPregnancyPayload): Observable<PatientPregnancyViewModel> {
		return this.patientHealthStatusHttpService
			.addPatientPregnancy(patientId, payload)
			.pipe(map(response => PatientPregnancyViewModel.mapFromHttpModel(response)));
	}

	addPatientPastHistory(patientId: string, payload: PatientChronicDiseasePayload): Observable<boolean> {
		return this.patientHealthStatusHttpService.addPatientPastHistory(patientId, payload);
	}

	addPatientSurgeryHistory(patientId: string, payload: PatientSurgeryHistoryPayload): Observable<boolean> {
		return this.patientHealthStatusHttpService.addPatientSurgeryHistory(patientId, payload);
	}

	addPatientAddiction(patientId: string, payload: PatientAddictionPayload): Observable<boolean> {
		return this.patientHealthStatusHttpService.addPatientAddiction(patientId, payload);
	}

	addPatientVaccination(patientId: string, payload: PatientVaccinationPayload): Observable<boolean> {
		return this.patientHealthStatusHttpService.addPatientVaccination(patientId, payload);
	}

	addPatientFamilyHistory(patientId: string, payload: FamilyHistoryDetails): Observable<boolean> {
		return this.patientHealthStatusHttpService.addPatientFamilyHistory(patientId, payload);
	}

  removePatientAllergy(patientId: string, payload: any): Observable<{ status: boolean }> {
		return this.patientHealthStatusHttpService.removePatientAllergy(patientId, payload);
  }

  removePatientPregnancy(patientId: string, payload: {deletedItems: number[], pregnancyStatus: boolean}) : Observable<{status: boolean}> {
    return this.patientHealthStatusHttpService.removePatientPregnancy(patientId,payload);
  }
}
