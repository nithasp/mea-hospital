import { Observable, of } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ConcurrencyScopeEnum } from "@shared/enums/concurrency-scope.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IDepartment, IDepartmentAssociationCheck } from "@shared/models/interfaces/http/IDepartment";
import { DepartmentPayload, DepartmentStatusPayload } from "@shared/models/payload/department.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class DepartmentHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getAllDepartments(filters: ICustomFilters = {}): Observable<IPageableData<IDepartment>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IDepartment>>>(
				`departments`,
				ErrorHandlerEnum.CORP_SETUP_DEPARTMENT_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getAllDepartmentCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService.get<IBase<IRecordCount>>(`departments-count`, setFilter(filters)).pipe(
			map(response => response.data?.count || 0),
			catchError(() => of(0))
		);
	}

	getDepartment(departmentId: string, filters: ICustomFilters): Observable<IDepartment> {
		return this.baseHttpService
			.get<IBase<IDepartment>>(`departments/${departmentId}`)
			.pipe(map(response => response.data));
	}

	addDepartment(payload: DepartmentPayload): Observable<IDepartment> {
		return this.baseHttpService.post<IBase<IDepartment>>(`departments`, payload).pipe(map(response => response.data));
	}

	updateDepartmentStatus(departmentId: string, payload: DepartmentStatusPayload): Observable<IDepartment> {
		return this.baseHttpService
			.patchWrapper<IBase<IDepartment>>(
				`departments/${departmentId}/status`,
				payload,
				ConcurrencyScopeEnum.UPDATE_DEPARTMENT_STATUS
			)
			.pipe(map(response => response.data));
	}

  getCompanyDetail(): Observable<any> {
		return this.baseHttpService
			.get<IBase<any>>('company')
			.pipe(map(response => response.data.items));
	}

  getCompanyDetailAutoComplete(): Observable<any> {
		return this.baseHttpService
			.get<IBase<any>>('company')
			.pipe(map(response => response.data));
	}

	checkDepartmentAssociation(departmentId: string): Observable<IBase<IDepartmentAssociationCheck[]>> {
		return this.baseHttpService.get<IBase<IDepartmentAssociationCheck[]>>(`departments/${departmentId}/association`)
			.pipe(map(response => response));
	}
}
