import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { PatientOrderCertificatePayload } from "@shared/models/payload/patient-certificate-and-forms.payload";
import { ChiefComplaintViewModel } from "@shared/models/view/chief-complaint.view";
import { VitalsBaseView } from "@shared/models/view/vitals.view";

import { PatientCertificateAndFormsHttpService } from "../http/patient-certificate-and-forms-http.service";

@Injectable()
export class PatientCertificateAndFormsWrapperService {
	constructor(private patientCertificateAndFormHttpService: PatientCertificateAndFormsHttpService) {}

	onCreateCertificateForms(payload: PatientOrderCertificatePayload): Observable<IBaseV2<string>> {
		return this.patientCertificateAndFormHttpService.onCreateCertificateForms(payload);
	}

	onUpdateAllCertificateForms(payload: PatientOrderCertificatePayload): Observable<IBaseV2<string>> {
		return this.patientCertificateAndFormHttpService.onUpdateAllCertificateForms(payload);
	}

	certificateFromPrint(filters: { id: number; thlang: boolean; type: string }): Observable<IBaseV2<{ pdf: any }>> {
		return this.patientCertificateAndFormHttpService.certificateFromPrint(filters);
	}

	getCertificateDataByVisit(visit_uuid: string, visit_type?: string) {
		return this.patientCertificateAndFormHttpService.getCertificateDataByVisit(visit_uuid, visit_type);
	}

	getChiefComplaintAndPresentIllness(visitId: string): Observable<ChiefComplaintViewModel> {
		return this.patientCertificateAndFormHttpService
			.getChiefComplaintAndPresentIllness(visitId)
			.pipe(map(response => ChiefComplaintViewModel.mapForViewModel(response)));
	}

	getPatientVitals(patientId: string, visitId: string): Observable<VitalsBaseView[]> {
		return this.patientCertificateAndFormHttpService
			.getPatientVitals(patientId, visitId)
			.pipe(map(response => response.items.map(item => VitalsBaseView.mapFromHttpModel(item))));
	}

	certificateFromPrintV2(filters: { thlang: boolean; id: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.patientCertificateAndFormHttpService.certificateFromPrintV2(filters);
	}

	certificateFromPrintTemplate(filters: { lang: string; type_id: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.patientCertificateAndFormHttpService.certificateFromPrintTemplate(filters);
	}
}
