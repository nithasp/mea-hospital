import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IActionStatus, IBase, IPageableData } from "@shared/models/interfaces/base/IBase";
import { IChronicDisease } from "@shared/models/interfaces/http/IChronicDisease";
import { IPatientFamilyHistory } from "@shared/models/interfaces/http/IPatientFamilyHistory";
import {
	IAllergy,
	IPatientAddiction,
	IPatientSurgeryHistory,
	IPatientVaccination
} from "@shared/models/interfaces/http/IPatientHealthStatus";
import { IPatientPregnancy } from "@shared/models/interfaces/http/IPatientPregnancy";
import { PatientAddictionPayload } from "@shared/models/payload/patient-addiction.payload";
import { PatientAllergyPayload } from "@shared/models/payload/patient-allergy.payload";
import { PatientChronicDiseasePayload } from "@shared/models/payload/patient-chronic-disease.payload";
import { PatientPregnancyPayload } from "@shared/models/payload/patient-pregnancy.payload";
import { PatientSurgeryHistoryPayload } from "@shared/models/payload/patient-surgery-history.payload";
import { PatientVaccinationPayload } from "@shared/models/payload/patient-vaccination.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

import { FamilyHistoryDetails } from "../../../../features/restricted-features/opd/opd-patient/opd-patient-list/patient-medical-details-dialog/patient-family-history-form/patient-family-history-form.component";

@Injectable()
export class PatientHealthStatusHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getPatientAllergy(patientId: string): Observable<IPageableData<IAllergy>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IAllergy>>>(`patients/${patientId}/allergies`)
			.pipe(map(response => response?.data));
	}

	getPatientPregnancy(patientId: string): Observable<IPageableData<IPatientPregnancy>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IPatientPregnancy>>>(`patients/${patientId}/pregnancy`)
			.pipe(map(response => response?.data));
	}

	// getPatientChronicDisease(patientId: string): Observable<IPageableData<IChronicDisease>> {
	// 	return this.baseHttpService
	// 		.get<IBase<IPageableData<IChronicDisease>>>(`patients/${patientId}/histories`)
	// 		.pipe(map(response => response?.data));
	// }

	getPatientPastHistory(patientId: string): Observable<IPageableData<IChronicDisease>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IChronicDisease>>>(`patients/${patientId}/histories`)
			.pipe(map(response => response?.data));
	}

	getFamilyHistory(patientId: string): Observable<IPatientFamilyHistory> {
		return this.baseHttpService
			.get<IBase<IPatientFamilyHistory>>(`patients/${patientId}/family-history`)
			.pipe(map(response => response?.data));
	}

	getSurgeryHistory(patientId: string): Observable<IPageableData<IPatientSurgeryHistory>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IPatientSurgeryHistory>>>(`patients/${patientId}/surgery-histories`)
			.pipe(map(response => response?.data));
	}

	getPatientVaccination(patientId: string): Observable<IPageableData<IPatientVaccination>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IPatientVaccination>>>(`patients/${patientId}/vaccinations`)
			.pipe(map(response => response?.data));
	}

	getPatientAddiction(patientId: string): Observable<IPageableData<IPatientAddiction>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IPatientAddiction>>>(`patients/${patientId}/addictions`)
			.pipe(map(response => response?.data));
	}

	addPatientAllergy(patientId: string, payload: PatientAllergyPayload): Observable<boolean> {
		return this.baseHttpService
			.post<IBase<IActionStatus>>(`patients/${patientId}/allergies`, payload)
			.pipe(map(response => !!response.data?.status));
	}

	addPatientPregnancy(patientId: string, payload: PatientPregnancyPayload): Observable<IPatientPregnancy> {
		return this.baseHttpService
			.post<IBase<IPatientPregnancy>>(`patients/${patientId}/pregnancy`, payload)
			.pipe(map(response => response.data));
	}

	addPatientPastHistory(patientId: string, payload: PatientChronicDiseasePayload): Observable<boolean> {
		return this.baseHttpService
			.post<IBase<IActionStatus>>(`patients/${patientId}/histories`, payload)
			.pipe(map(response => !!response.data?.status));
	}

	addPatientSurgeryHistory(patientId: string, payload: PatientSurgeryHistoryPayload): Observable<boolean> {
		return this.baseHttpService
			.post<IBase<IActionStatus>>(`patients/${patientId}/surgery-histories`, payload)
			.pipe(map(response => !!response.data?.status));
	}

	addPatientAddiction(patientId: string, payload: PatientAddictionPayload): Observable<boolean> {
		return this.baseHttpService
			.post<IBase<IActionStatus>>(`patients/${patientId}/addictions`, payload)
			.pipe(map(response => !!response.data?.status));
	}

	addPatientVaccination(patientId: string, payload: PatientVaccinationPayload): Observable<boolean> {
		return this.baseHttpService
			.post<IBase<IActionStatus>>(`patients/${patientId}/vaccinations`, payload)
			.pipe(map(response => !!response.data?.status));
	}

	addPatientFamilyHistory(patientId: string, payload: FamilyHistoryDetails): Observable<boolean> {
		return this.baseHttpService
			.post<IBase<IActionStatus>>(`patients/${patientId}/family-history`, payload)
			.pipe(map(response => !!response.data?.status));
	}

  removePatientAllergy(patientId: string, payload: any): Observable<{ status: boolean }> {
		return this.baseHttpService
			.delete<IBase<{ status: boolean }>>(`patients/${patientId}/allergies`, payload)
			.pipe(map(response => response.data));
	}

  removePatientPregnancy(patientId: string, payload: {deletedItems: number[], pregnancyStatus: boolean}) : Observable<{ status: boolean }>{
    return this.baseHttpService
      .delete<IBase<{status: boolean}>>(`patients/${patientId}/pregnancies`, payload)
      .pipe(map(response => response.data))
  }
}
