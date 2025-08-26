import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { setFilter } from "@shared/functions/form.functions";
import { getFullName, translateFullName } from "@shared/functions/translation.functions";
import { IBase, IData, IDeletableEntity, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IConfiguration } from "@shared/models/interfaces/http/IConfiguration";
import {
	IDoctorInfo,
	IStaff,
	IStaffAssign,
	IStaffBasicInfo,
	IStaffIdentificationInfo,
	IStaffQualificationInfo
} from "@shared/models/interfaces/http/IStaff";
import {
	StaffAssignPayload,
	StaffIdentificationPayload,
	StaffPayload,
	StaffQualificationPayload
} from "@shared/models/payload/staff.payload";
import { Person } from "@shared/models/view/person.view";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";
import _ from "lodash";

@Injectable()
export class StaffHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getOrganizationStaffs(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<IStaff>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IStaff>>>(
				`corp-company/${organizationId}/staffs`,
				ErrorHandlerEnum.ORGANIZATION_STAFF,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getOrganizationStaffsAutoComplete(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<IStaff>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IStaff>>>(
				`corp-company/${organizationId}/staffs`,
				setFilter(filters)
			)
			.pipe(
				map(response => {
					response.data.items.map(item => {
						item.fullNameWithInitial = getFullName(
							item.personDetail.personTitle?.label || "",
							item.personDetail.firstName || item.personDetail.firstName_th,
							item.personDetail.middleName || item.personDetail.middleName_th,
							item.personDetail.lastName || item.personDetail.lastName_th
						);
					});
					return response?.data;
				})
			);
	}

	getOrganizationStaffCount(organizationId: string, filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.get<IBase<IRecordCount>>(`corp-company/${organizationId}/staffs-count`, setFilter(filters))
			.pipe(map(response => response.data?.count || 1));
	}

	getStaff(organizationId: string, staffId: string): Observable<IStaffBasicInfo> {
		return this.baseHttpService
			.get<IBase<IStaffBasicInfo>>(`corp-company/${organizationId}/staff/${staffId}/basic-info`)
			.pipe(map(response => response.data));
	}

	addStaff(organizationId: string, payload: StaffPayload): Observable<IStaffBasicInfo> {
		return this.baseHttpService
			.post<IBase<IStaffBasicInfo>>(`corp-company/${organizationId}/staff/basic-info`, payload)
			.pipe(map(response => response.data));
	}

	getStaffQualificationDetails(organizationId: string, staffId: string): Observable<IStaffQualificationInfo> {
		return this.baseHttpService
			.get<IBase<IStaffQualificationInfo>>(`corp-company/${organizationId}/staff/${staffId}/qualifications`)
			.pipe(map(response => response.data));
	}

	addStaffQualificationDetails(
		organizationId: string,
		staffId: string,
		payload: StaffQualificationPayload
	): Observable<IStaffQualificationInfo> {
		return this.baseHttpService
			.post<IBase<IStaffQualificationInfo>>(`corp-company/${organizationId}/staff/${staffId}/qualifications`, payload)
			.pipe(map(response => response.data));
	}

	getStaffIdentificationDetails(organizationId: string, staffId: string): Observable<IStaffIdentificationInfo> {
		return this.baseHttpService
			.get<IBase<IStaffIdentificationInfo>>(`corp-company/${organizationId}/staff/${staffId}/identifications`)
			.pipe(map(response => response.data));
	}

	addStaffIdentificationDetails(
		organizationId: string,
		staffId: string,
		payload: StaffIdentificationPayload
	): Observable<IStaffIdentificationInfo> {
		return this.baseHttpService
			.post<IBase<IStaffIdentificationInfo>>(`corp-company/${organizationId}/staff/${staffId}/identifications`, payload)
			.pipe(map(response => response.data));
	}

	getStaffAssignDetails(organizationId: string, staffId: string): Observable<IData<IStaffAssign>> {
		return this.baseHttpService
			.get<IBase<IData<IStaffAssign>>>(`corp-company/${organizationId}/staff/${staffId}/staff-assign`)
			.pipe(map(response => response.data));
	}

  getStaffAssignDetailsInfo(organizationId: string, staffId: string): Observable<IData<IStaffAssign>> {
		return this.baseHttpService
			.get<IBase<IData<IStaffAssign>>>(`corp-company/${organizationId}/staff/${staffId}/staff-assign-info`)
			.pipe(map(response => response.data));
	}

	addStaffAssignDetails(
		organizationId: string,
		staffId: string,
		payload: IDeletableEntity<StaffAssignPayload, string>
	): Observable<IData<IStaffAssign>> {
		return this.baseHttpService
			.post<IBase<IData<IStaffAssign>>>(`corp-company/${organizationId}/staff/${staffId}/staff-assign`, payload)
			.pipe(map(response => response.data));
	}

	getAffiliation(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<IConfiguration>> {
		_.set(filters, "q.selectedIdOnTop", []);
		return this.baseHttpService
			.get<IBase<IPageableData<IConfiguration>>>(
				`corp-company/${organizationId}/staff-attributes/affiliations`,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getPosition(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<IConfiguration>> {
		_.set(filters, "q.selectedIdOnTop", []);
		return this.baseHttpService
			.get<IBase<IPageableData<IConfiguration>>>(
				`corp-company/${organizationId}/staff-attributes/positions`,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getLevels(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<IConfiguration>> {
		_.set(filters, "q.selectedIdOnTop", []);
		return this.baseHttpService
			.get<IBase<IPageableData<IConfiguration>>>(
				`corp-company/${organizationId}/staff-attributes/levels`,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getAllDoctors(organizationId: string, pageConfig: ICommonFilters): Observable<IPageableData<IDoctorInfo>> {
		return this.baseHttpService
			.get<IBase<IPageableData<IDoctorInfo>>>(
				`corp-company/${organizationId}/staffs/doctors/overview`,
				setFilter(pageConfig)
			)
			.pipe(
				map(response => {
					response.data.items.map(item => {
						item.fullNameWithInitial = translateFullName(item as Person, TranslationLanguageEnum.ENGLISH);
						item.fullNameWithInitialTH = translateFullName(item as Person, TranslationLanguageEnum.THAI);
					});
					return response?.data;
				})
			);
	}

	getSpecialization(organizationId: string, filters: ICustomFilters = {}): Observable<IPageableData<IConfiguration>> {
		_.set(filters, "q.selectedIdOnTop", []);
		return this.baseHttpService
			.get<IBase<IPageableData<IConfiguration>>>(
				`corp-company/${organizationId}/staff-attributes/specializations`,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

  updateStaffNote(organizationId: string, payload: StaffPayload): Observable<IStaffBasicInfo> {
		return this.baseHttpService
			.post<IBase<IStaffBasicInfo>>(`corp-company/${organizationId}/staff/noteUpdate`, payload)
			.pipe(map(response => response.data));
	}


  updateStaffPreferredLocation(organizationId: string, staffId: string, payload: any): Observable<IData<IStaffAssign>> {
    return this.baseHttpService
      .post<IBase<IData<IStaffAssign>>>(`corp-company/${organizationId}/staff/${staffId}/preferred-location`, payload)
      .pipe(map(response => response.data));
  }
}
