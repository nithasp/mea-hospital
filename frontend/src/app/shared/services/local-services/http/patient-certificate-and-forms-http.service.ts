import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions";
import { IBase, IData } from "@shared/models/interfaces/base/IBase";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IChiefComplaintAndPresentIllness } from "@shared/models/interfaces/http/IChiefComplaint";
import { IVitalBase } from "@shared/models/interfaces/http/IPatientVisitData";
import { PatientOrderCertificatePayload } from "@shared/models/payload/patient-certificate-and-forms.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class PatientCertificateAndFormsHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	onCreateCertificateForms(payload: PatientOrderCertificatePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`certificate-forms`, payload)
			.pipe(map(response => response));
	}

	onUpdateAllCertificateForms(payload: PatientOrderCertificatePayload): Observable<IBaseV2<string>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<string>>(`certificate-forms`, payload)
			.pipe(map(response => response));
	}

	certificateFromPrint(filters: { id: number; thlang: boolean; type?: string }): Observable<IBaseV2<{ pdf: any }>> {
		const type = filters.type;
		delete filters.type;

		return this.baseGatewayHttpService.getPDFReport(`certificate-forms/print/${type}`, setFilter(filters));
	}

	getCertificateDataByVisit(visit_uuid: string, visit_type?: string) {
		return this.baseGatewayHttpService.get<IBaseV2<any>>(`certificate-forms/${visit_uuid}`, setFilter({ visit_type }));
	}

	getChiefComplaintAndPresentIllness(visitIdUlid: string): Observable<IChiefComplaintAndPresentIllness> {
		return this.baseGatewayHttpService
			.get<IBase<IChiefComplaintAndPresentIllness>>(`visit/${visitIdUlid}/chief-complaint`)
			.pipe(map(response => response?.data));
	}

	getPatientVitals(patientId: string, visitId: string): Observable<IData<IVitalBase>> {
		return this.baseGatewayHttpService
			.get<IBase<IData<IVitalBase>>>(`patients/${patientId}/visits/${visitId}/vitals`)
			.pipe(map(response => response.data));
	}

	certificateFromPrintV2(filters: { thlang: boolean; id: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFReport(`certificate-forms/print/or-consent`, setFilter(filters));
	}

	certificateFromPrintTemplate(filters: { lang: string; type_id: number }): Observable<IBaseV2<{ pdf: any }>> {
		return this.baseGatewayHttpService.getPDFPrint(`check-up/form`, filters);
	}
}
