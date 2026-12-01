import { EMPTY, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IpdHttpService } from "@shared/services/local-services/http/ipd-http.service";
import { IIPDPatientListFilters } from "@shared/models/interfaces/filters/IIPDPatientListFilters";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { PatientAdmit, PatientCheckIn } from "@shared/models/interfaces/http/IIPD";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { IPaymentTypes } from "@shared/models/interfaces/http/IPaymentTypes";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IPDDoctorPatientListPayload } from "@shared/models/payload/ipd-doctor-patient-list.payload";
import { IPDCaseTransferFilter } from "@shared/models/interfaces/filters/IPDCaseTransferFilter";
import { IpdCaseTransferPayload } from "@shared/models/payload/ipd-case-transfer.payload";
import { IIPDCaseTransfer } from "@shared/models/interfaces/http/IIPDCaseTransfer";
import { ExaminationNoteViewModel } from "@shared/models/view/examination-note.view";

@Injectable()
export class IpdWrapperService {
	constructor(
		private ipdHttpService: IpdHttpService,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService,
		private sharedWrapperService: SharedWrapperService,
		private baseGatewayHttpService: BaseGatewayHttpService
	) {}

	getDoctorPatientList(filters: IIPDPatientListFilters = {}): Observable<IDataV2<IPDDoctorPatientListViewModel>> {
		return this.ipdHttpService.getDoctorPatientList(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => IPDDoctorPatientListViewModel.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response as any;
			})
		);
	}

	toAdmitPatient(payload: PatientAdmit): Observable<IDataV2<any>> {
		return this.ipdHttpService.admitPatient(payload).pipe(map(response => response as any));
	}

	toCheckInPatient(payload: PatientCheckIn): Observable<IDataV2<any>> {
		return this.ipdHttpService.checkInPatient(payload).pipe(map(response => response as any));
	}

	toLockUnlock(admissionId: number, action: number): Observable<IDataV2<any>> {
		return this.ipdHttpService.patientLockUnlock(admissionId, action).pipe(map(response => response as any));
	}

	getDoctorStart(payload: any, id: number): Observable<IDataV2<any>> {
		return this.ipdHttpService.doctorStart(payload, id).pipe(map(response => response as any));
	}
	getAdmissionById(admissionId: number): Observable<IPDDoctorPatientListViewModel> {
		return this.ipdHttpService
			.getAdmissionById(admissionId)
			.pipe(map(response => IPDDoctorPatientListViewModel.mapFromHttpModel(response)));
	}

	forwardToDoctor(admissionId: number, doctorUUId: string, doctorName: string, visitUUId: string): Observable<string> {
		return this.ipdHttpService.forwardToDoctor(admissionId, doctorUUId, doctorName, visitUUId);
	}

	exportXLSX(endpoint: string, filters: any) {
		return this.baseGatewayHttpService.postXlsx(endpoint, filters).pipe(map(response => response));
	}

	getPaymentTypes(organizationId: string) {
		return this.autocompleteService.getAutocompleteOptions<IPaymentTypes>(
			this.ipdHttpService.getPaymentTypes(organizationId),
			item =>
				AutoCompleteOption.mapData<IPaymentTypes>(
					item,
					["paymentMethod", "idInt"],
					["paymentMethod", "label"],
					["paymentMethod", "thaiLabel"]
				)
		);
	}

	getPaymentTypesNames(organizationId: string) {
		return this.autocompleteService.getAutocompleteOptions<IPaymentTypes>(
			this.ipdHttpService.getPaymentTypes(organizationId),
			item =>
				AutoCompleteOption.mapData<IPaymentTypes>(
					item,
					["paymentMethod", "label"],
					["paymentMethod", "label"],
					["paymentMethod", "thaiLabel"]
				)
		);
	}

	updateAdmission(payload: IPDDoctorPatientListPayload): Observable<IDataV2<any>> {
		return this.ipdHttpService.updateAdmission(payload);
	}

	createCaseTransfer(payload: IpdCaseTransferPayload): Observable<IDataV2<any>> {
		return this.ipdHttpService.createCaseTransfer(payload);
	}

	getCaseTransferList(filters: IPDCaseTransferFilter): Observable<IDataV2<IIPDCaseTransfer>> {
		return this.ipdHttpService.getCaseTransfer(filters);
	}

  getExaminationNote(visitUlid: string): Observable<ExaminationNoteViewModel> {
		return this.ipdHttpService
			.getExaminationNote(visitUlid)
			.pipe(map(response => ExaminationNoteViewModel.mapFromHttpModel(response?.examination_note ?? {})));
	}

	getDiagnosis(filters: { admission_number: string }): Observable<any> {
		return this.ipdHttpService
			.getDiagnosis(filters)
			.pipe(map(response => response.map((item: { diagnosis: any }) => item.diagnosis).flat()));
	}
}
