import { map } from "rxjs";
import { Observable } from "rxjs/internal/Observable";

import { Injectable } from "@angular/core";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IPatientMangementConsultsFilters } from "@shared/models/interfaces/filters/IPatientMangementConsultsFilters";
import { PatientManagementConsultsPayload } from "@shared/models/payload/paitent-management-consults.payload";
import { PatientManagementConsultsUpdatePayload } from "@shared/models/payload/paitent-management-consults-update.payload";
import { PatientManagementConsultsRecordViewModel } from "@shared/models/view/patient-management-consults.view";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

import { PatientManagementHttpService } from "../http/patient-management-http.service";

@Injectable()
export class PatientManagementWrapperService {
	constructor(
		private patientManagementHttpService: PatientManagementHttpService,
		private sharedWrapperService: SharedWrapperService,
		private baseGatewayHttpService: BaseGatewayHttpService
	) {}

	getAllConsults(
		filters: IPatientMangementConsultsFilters
	): Observable<IDataV2<PatientManagementConsultsRecordViewModel>> {
		return this.patientManagementHttpService.getConsults(filters).pipe(
			map(response => {
				if (response?.data.content) {
					let formattedContent = response.data.content.map((item: any) =>
						PatientManagementConsultsRecordViewModel.mapFromHttpModel(item)
					);
					return { ...response.data, content: formattedContent };
				} else return response as any;
			})
		);
	}

	createConsults(payload: PatientManagementConsultsPayload): Observable<IBaseV2<any>> {
		return this.patientManagementHttpService.createConsults(payload);
	}

	getConsultsById(admissionId: number) {
		return this.patientManagementHttpService.getConsultsById(admissionId).pipe(map(response => response));
	}

	updateConsults(payload: PatientManagementConsultsPayload, id: number): Observable<IBaseV2<any>> {
		return this.patientManagementHttpService.updateConsults(payload, id);
	}

	updateConsultStatus(payload: PatientManagementConsultsUpdatePayload): Observable<IBaseV2<any>> {
		return this.patientManagementHttpService.updateConsultStatus(payload);
	}

	deleteConsultRecords(itemIds: number): Observable<any> {
		return this.patientManagementHttpService.deleteConsultRecords(itemIds);
	}

	updateSecondaryDoctorConsults(payload: any, id: number): Observable<IBaseV2<any>> {
		return this.patientManagementHttpService.updateSecondaryDoctorConsults(payload, id);
	}
}
