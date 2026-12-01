import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IData } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IOperationalArea,
	IOperationalAreaAccessCount,
	IUserOperationalAreaAccess,
	IUserOperationalAreaAccessCount,
  IUserOperationalAreaTeamAccessCount,
  IUserRoleAccess
} from "@shared/models/interfaces/http/IOperationalArea";
import { OperationalAreaUserAccessPayload } from "@shared/models/payload/operational-area.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class OperationalAreaHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getOperationalArea(filters: ICustomFilters = {}): Observable<IData<IOperationalArea>> {
		return this.baseHttpService
			.get<IBase<IData<IOperationalArea>>>(`operational-areas`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getOperationalAreasForUser(userId: string): Observable<IData<IUserOperationalAreaAccess>> {
		return this.baseHttpService
			.get<IBase<IData<IUserOperationalAreaAccess>>>(`users/${userId}/attach-operational-areas`)
			.pipe(map(response => response.data));
	}

	updateOperationalAreasForUser(
		userId: string,
		payload: { oaFunctions: OperationalAreaUserAccessPayload[] }
	): Observable<IData<IUserOperationalAreaAccess>> {
		return this.baseHttpService
			.post<IBase<IData<IUserOperationalAreaAccess>>>(`users/${userId}/attach-operational-areas`, payload)
			.pipe(map(response => response.data));
	}

	getOperationalAreaCount(filter: ICustomFilters = {}): Observable<IOperationalAreaAccessCount> {
		return this.baseHttpService
			.get<IBase<IOperationalAreaAccessCount>>(`operational-areas-count`, setFilter(filter))
			.pipe(map(response => response?.data));
	}

	getOperationalAreaTeamsCount(userId: string): Observable<IData<IUserOperationalAreaTeamAccessCount>> {
		return this.baseHttpService
			.get<IBase<IData<IUserOperationalAreaTeamAccessCount>>>(`app-teams-role-operational-areas-counts/${userId}`)
			.pipe(map(response => response?.data));
	}

  getRoleAccessList(userId: string): Observable<IData<IUserRoleAccess>> {
		return this.baseHttpService
			.get<IBase<IData<IUserRoleAccess>>>(`app-roles-access/user/${userId}`)
			.pipe(map(response => response.data));
	}
}
