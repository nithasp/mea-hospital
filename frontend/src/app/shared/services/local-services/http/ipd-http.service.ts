import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IBase, IPageableData } from "@shared/models/interfaces/base/IBase";
import { IBaseV2, IDataV2, IPageRecordsV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IIPDPatientListFilters } from "@shared/models/interfaces/filters/IIPDPatientListFilters";
import { IPDCaseTransferFilter } from "@shared/models/interfaces/filters/IPDCaseTransferFilter";
import { PatientAdmit, PatientCheckIn } from "@shared/models/interfaces/http/IIPD";
import { IIPDDoctorPatientList } from "@shared/models/interfaces/http/IIPDDoctorPatientList";
import { IPaymentTypes } from "@shared/models/interfaces/http/IPaymentTypes";
import { IpdCaseTransferPayload } from "@shared/models/payload/ipd-case-transfer.payload";
import { IPDDoctorPatientListPayload } from "@shared/models/payload/ipd-doctor-patient-list.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import { IExaminationNote } from "@shared/models/interfaces/http/IExaminationNote";
import { IIPDPharmacyMedProfile } from "@shared/models/interfaces/http/IIPDPharmacyMedProfile";
import { setFilter } from "@shared/functions";

@Injectable()
export class IpdHttpService {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}

	getDoctorPatientList(filters: IIPDPatientListFilters = {}): Observable<IDataV2<IIPDDoctorPatientList>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<IDataV2<IIPDDoctorPatientList>>>(`admission/ipd/list`, filters)
			.pipe(map(response => response.data));
	}

	admitPatient(payload: PatientAdmit): Observable<PatientAdmit> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<PatientAdmit>>(`admission/status`, payload)
			.pipe(map(response => response.data));
	}

	checkInPatient(payload: PatientCheckIn): Observable<PatientCheckIn> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<PatientCheckIn>>(`admission/checked-in`, payload)
			.pipe(map(response => response.data));
	}

	patientLockUnlock(admissionId: number, action: number): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<PatientAdmit>>(`admission/billing-status/${admissionId}?action=${action}`, {})
			.pipe(map(response => response.data));
	}

	doctorStart(payload: any, id: number): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<PatientAdmit>>(`admission/${id}`, payload)
			.pipe(map(response => response.data));
	}

	getAdmissionById(admissionId: number): Observable<IIPDDoctorPatientList> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IIPDDoctorPatientList>>(`admission/${admissionId}`)
			.pipe(map(response => response.data));
	}

	forwardToDoctor(admissionId: number, doctorUUId: string, doctorName: string, visitUUId: string): Observable<string> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<string>>(`admission/updateDoctorInfo`, {
				admission_id: admissionId,
				doctor_uuid: doctorUUId,
				doctor_name: doctorName,
				visit_ulid: visitUUId
			})
			.pipe(map(response => response.data));
	}

	getPaymentTypes(organizationId: string): Observable<IPageableData<IPaymentTypes>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IPaymentTypes>>>(`corp-company/${organizationId}/org-payment-methods`)
			.pipe(map(response => response?.data));
	}

	updateAdmission(payload: IPDDoctorPatientListPayload): Observable<any> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<PatientAdmit>>(`admission/${payload.id}`, payload)
			.pipe(map(response => response.data));
	}

	createCaseTransfer(payload: IpdCaseTransferPayload): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`ipd/case-transfer`, payload)
			.pipe(map(response => response.data));
	}

	getCaseTransfer(payload: IPDCaseTransferFilter): Observable<any> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`ipd/case-transfer/list`, payload)
			.pipe(map(response => response.data));
	}

  getExaminationNote(visitUlid: string): Observable<{ examination_note: IExaminationNote }> {
		return this.baseGatewayHttpService
			.get<IBaseV2<{ examination_note: IExaminationNote }>>(`patient-profile/visit/${visitUlid}/examination-note`)
			.pipe(map(response => response.data));
	}

	getDiagnosis(filters: { admission_number: string }): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`admission-note/ipd/list?${filters.admission_number}`, setFilter(filters))
			.pipe(map(response => response.data));
	}
}
