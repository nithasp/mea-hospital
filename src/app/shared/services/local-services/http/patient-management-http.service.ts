import { map, Observable } from "rxjs";

import { Injectable } from "@angular/core";
import { IBaseV2 } from "@shared/models/interfaces/base/IBaseV2";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { PatientManagementConsultsPayload } from "@shared/models/payload/paitent-management-consults.payload";
import { PatientManagementConsultsUpdatePayload } from "@shared/models/payload/paitent-management-consults-update.payload";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class PatientManagementHttpService {
	constructor(private baseHttpService: BaseHttpService, private baseGatewayHttpService: BaseGatewayHttpService) {}
	// patient-service

	getConsults(filters: ICommonFiltersV2): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`patient_management/consultations`, filters)
			.pipe(map(response => response));
	}

	createConsults(payload: PatientManagementConsultsPayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.post<IBaseV2<any>>(`patient_management/consultation`, payload)
			.pipe(map(response => response));
	}
	// id stand for consults id
	getConsultsById(id: number): Observable<any> {
		return this.baseGatewayHttpService
			.get<IBaseV2<any>>(`patient_management/consultation/${id}`)
			.pipe(map(response => response.data));
	}

	updateConsults(payload: PatientManagementConsultsPayload, id: number): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`patient_management/consultation/${id}`, payload)
			.pipe(map(response => response));
	}
	//patient_management/status/update
	updateConsultStatus(payload: PatientManagementConsultsUpdatePayload): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`patient_management/status/update`, payload)
			.pipe(map(response => response));
	}

	deleteConsultRecords(itemIds: number): Observable<any> {
		return this.baseGatewayHttpService.delete<IBaseV2<any>>(`patient_management/consultation/${itemIds}`, {});
	}

	updateSecondaryDoctorConsults(payload: any, id: number): Observable<IBaseV2<any>> {
		return this.baseGatewayHttpService
			.patch<IBaseV2<any>>(`patient_management/update/consultation/${id}`, payload)
			.pipe(map(response => response));
	}
}
