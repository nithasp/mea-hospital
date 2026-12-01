import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IData, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IRole, IRoleAccessCount, IRoleTeams } from "@shared/models/interfaces/http/IRole";
import { RolePayload } from "@shared/models/payload/role.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class RoleHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getRoles(filters: ICustomFilters = {}): Observable<IPageableData<IRole>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<IRole>>>(
				`app-roles`,
				ErrorHandlerEnum.USER_MANAGEMENT_SETUP_APP_ROLE_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getRoleCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService
			.getWrapper<IBase<IRecordCount>>(
				`app-roles-count`,
				ErrorHandlerEnum.USER_MANAGEMENT_SETUP_APP_ROLE_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data?.count || 0));
	}

	getRole(appRoleId: string, filters: ICustomFilters): Observable<IRole> {
		return this.baseHttpService
			.getWrapper<IBase<IRole>>(
				`app-roles/${appRoleId}`,
				ErrorHandlerEnum.USER_MANAGEMENT_SETUP_APP_ROLE_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	addRole(payload: RolePayload): Observable<IRole> {
		return this.baseHttpService.post<IBase<IRole>>(`app-roles`, payload).pipe(map(response => response.data));
	}

	getTeamsForRoles(filters: ICustomFilters = {}): Observable<IData<IRoleTeams>> {
		return this.baseHttpService
			.getWrapper<IBase<IData<IRoleTeams>>>(
				`role-teams`,
				ErrorHandlerEnum.USER_MANAGEMENT_SETUP_TEAM_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getRoleOperationalAreaCount(filters: ICustomFilters = {}): Observable<IData<IRoleAccessCount>> {
		return this.baseHttpService
			.getWrapper<IBase<IData<IRoleAccessCount>>>(
				`app-role-operational-areas-counts`,
				ErrorHandlerEnum.USER_MANAGEMENT_SETUP_OA_ACCESS_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}
}
