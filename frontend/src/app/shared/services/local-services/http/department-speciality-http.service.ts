import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ConcurrencyScopeEnum } from "@shared/enums/concurrency-scope.enum";
import { IBase } from "@shared/models/interfaces/base/IBase";
import { ISpeciality } from "@shared/models/interfaces/http/IDepartment";
import { SpecialtyStatusPayload } from "@shared/models/payload/department.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class DepartmentSpecialityHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	updateHospitalSpecialtyStatus(
		msoIdUlid: string,
		specialtyId: string,
		payload: SpecialtyStatusPayload
	): Observable<ISpeciality> {
		return this.baseHttpService
			.patchWrapper<IBase<ISpeciality>>(
				`hospitals/${msoIdUlid}/specialities/${specialtyId}/status`,
				payload,
				ConcurrencyScopeEnum.UPDATE_HOSPITAL_SPECIALTY_STATUS
			)
			.pipe(map(response => response.data));
	}

	updateClinicSpecialtyStatus(
		msoIdUlid: string,
		specialtyId: string,
		payload: SpecialtyStatusPayload
	): Observable<ISpeciality> {
		return this.baseHttpService
			.patchWrapper<IBase<ISpeciality>>(
				`clinics/${msoIdUlid}/specialities/${specialtyId}/status`,
				payload,
				ConcurrencyScopeEnum.UPDATE_CLINIC_SPECIALTY_STATUS
			)
			.pipe(map(response => response.data));
	}
}
