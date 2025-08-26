import { EMPTY, Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { DepartmentSpecialityEntityEnum } from "@shared/enums/department-speciality-entity-enum";
import { SpecialtyStatusPayload } from "@shared/models/payload/department.payload";
import { SpecialityViewModel } from "@shared/models/view/department.view";
import { DepartmentSpecialityHttpService } from "@shared/services/local-services/http/department-speciality-http.service";

@Injectable()
export class DepartmentSpecialityWrapperService {
	constructor(private departmentSpecialityHttpService: DepartmentSpecialityHttpService) {}

	updateSpecialtyStatus(
		departmentSpecialityEntity: DepartmentSpecialityEntityEnum,
		msoIdUlid: string,
		specialtyId: string,
		payload: SpecialtyStatusPayload
	): Observable<SpecialityViewModel> {
		if (departmentSpecialityEntity === DepartmentSpecialityEntityEnum.CLINIC) {
			return this.departmentSpecialityHttpService
				.updateClinicSpecialtyStatus(msoIdUlid, specialtyId, payload)
				.pipe(map(response => SpecialityViewModel.mapFromHttpModel(response)));
		} else if (departmentSpecialityEntity === DepartmentSpecialityEntityEnum.HOSPITAL) {
			return this.departmentSpecialityHttpService
				.updateHospitalSpecialtyStatus(msoIdUlid, specialtyId, payload)
				.pipe(map(response => SpecialityViewModel.mapFromHttpModel(response)));
		}
		return EMPTY;
	}
}
