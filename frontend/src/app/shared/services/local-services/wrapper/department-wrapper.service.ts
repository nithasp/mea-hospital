import { EMPTY, Observable, Subject } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { DepartmentEntityEnum } from "@shared/enums/department-entity.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { isArray } from "@shared/functions/utility.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { IDepartment } from "@shared/models/interfaces/http/IDepartment";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { DepartmentPayload, DepartmentStatusPayload } from "@shared/models/payload/department.payload";
import { DepartmentAssociationCheckViewModel, DepartmentViewModel } from "@shared/models/view/department.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { HospitalClinicService } from "@shared/services/global-services/wrapper/hospital-clinic.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ICompany } from "@shared/models/interfaces/http/ICompany";

@Injectable()
export class DepartmentWrapperService {
	updateDepartmentCount$ = new Subject<void>();

	constructor(
		private departmentHttpService: DepartmentHttpService,
		private hospitalHttpService: HospitalHttpService,
		private clinicHttpService: ClinicHttpService,
		private hospitalClinicService: HospitalClinicService,
		private autocompleteService: AutocompleteService
	) {}

	addDepartment(payload: DepartmentPayload): Observable<DepartmentViewModel> {
		return this.departmentHttpService
			.addDepartment(payload)
			.pipe(map(response => DepartmentViewModel.mapFromHttpModel(response)));
	}

	getDepartmentsForEntity(
		departmentEntityEnum: DepartmentEntityEnum,
		filters: ICustomFilters = {}
	): Observable<IPageableData<DepartmentViewModel>> {
		return this.departmentHttpService.getAllDepartments(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => DepartmentViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getDepartmentForAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IDepartment>>> {
		return this.autocompleteService.getAutocompleteOptions<IDepartment>(
			this.departmentHttpService.getAllDepartments(filters),
			item => AutoCompleteOption.mapData<IDepartment>(item, ["idUlid"], ["title"])
		);
	}

	getDeptHospitalName(data: Array<DepartmentViewModel>): Observable<Array<DepartmentViewModel>> {
		if (!data || !data?.length) {
			return EMPTY;
		}
		const ids = isArray(data)
			? data.filter(item => item.parentMsoTypeValue === MsoTypeEnum.HOSPITAL).map(item => item.entityId)
			: [];
		const filters: ICommonFilters = { q: { filters: { idUlids: ids } } };
		return this.hospitalClinicService.getHospitalClinicOverView<DepartmentViewModel>(
			this.hospitalHttpService.getHospitalOverview(filters),
			data,
			(item: IHospital | IClinic, value): Array<DepartmentViewModel> => {
				return value.map(value1 => {
					if (item.idUlid === value1.entityId) {
						value1.entityName = item.title;
					}
					return value1;
				});
			}
		);
	}

	getDeptClinicName(data: Array<DepartmentViewModel>): Observable<Array<DepartmentViewModel>> {
		if (!data || !data?.length) {
			return EMPTY;
		}
		const ids = isArray(data)
			? data.filter(item => item.parentMsoTypeValue === MsoTypeEnum.CLINIC).map(item => item.entityId)
			: [];
		const filters: ICommonFilters = { q: { filters: { idUlids: ids } } };
		return this.hospitalClinicService.getHospitalClinicOverView<DepartmentViewModel>(
			this.clinicHttpService.getClinicOverview(filters),
			data,
			(item: IHospital | IClinic, value): Array<DepartmentViewModel> => {
				return value.map(value1 => {
					if (item.idUlid === value1.entityId) {
						value1.entityName = item.title;
					}
					return value1;
				});
			}
		);
	}

	getDepartmentCount(filters: ICustomFilters = {}): Observable<number> {
		return this.departmentHttpService.getAllDepartmentCount(filters);
	}

	getDepartment(departmentId: string, filters: ICustomFilters = {}): Observable<DepartmentViewModel> {
		return this.departmentHttpService.getDepartment(departmentId, filters).pipe(
			map(response => {
				return DepartmentViewModel.mapFromHttpModel(response);
			})
		);
	}

	getUpdatedDepartmentCount() {
		return this.updateDepartmentCount$.asObservable();
	}

	updateDepartmentStatus(departmentId: string, payload: DepartmentStatusPayload): Observable<DepartmentViewModel> {
		return this.departmentHttpService
			.updateDepartmentStatus(departmentId, payload)
			.pipe(map(response => DepartmentViewModel.mapFromHttpModel(response)));
	}

  getCompanyDetail(): Observable<any>{
    return this.departmentHttpService.getCompanyDetail().pipe(
			map(response => {
				return response;
			})
		);
  }
  
  getCompanyDetailAutoCompleteOptions(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<ICompany>>> {
		return this.autocompleteService.getAutocompleteOptions<ICompany>(
			this.departmentHttpService.getCompanyDetailAutoComplete(),
			item => AutoCompleteOption.mapData<ICompany>(item, ["idUlid"], ["title"])
		);
	}  

	checkDepartmentAssociation(departmentId: string): Observable<DepartmentAssociationCheckViewModel> {
		return this.departmentHttpService.checkDepartmentAssociation(departmentId)
			.pipe(map(response => DepartmentAssociationCheckViewModel.mapFromHttpModel(response.data[0])));
	}
}
