import { Observable, of } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { setFilter } from "@shared/functions/form.functions";
import { IBase, IData, IPageableData, IRecordCount } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { ITeam, ITeamRoles, ITeamUsersCount } from "@shared/models/interfaces/http/ITeam";
import { TeamPayload } from "@shared/models/payload/team.payload";
import { BaseHttpService } from "@shared/services/global-services/base/base-http.service";

@Injectable()
export class TeamHttpService {
	constructor(private baseHttpService: BaseHttpService) {}

	getAllTeam(filters: ICustomFilters = {}): Observable<IPageableData<ITeam>> {
		return this.baseHttpService
			.getWrapper<IBase<IPageableData<ITeam>>>(
				`teams`,
				ErrorHandlerEnum.USER_MANAGEMENT_SETUP_TEAM_LIST,
				setFilter(filters)
			)
			.pipe(map(response => response.data));
	}

	getTeamCount(filters: ICustomFilters = {}): Observable<number> {
		return this.baseHttpService.get<IBase<IRecordCount>>(`teams-count`, setFilter(filters)).pipe(
			map(response => response.data?.count || 0),
			catchError(() => of(0))
		);
	}

	addTeam(payload: TeamPayload): Observable<ITeam> {
		return this.baseHttpService.post<IBase<ITeam>>(`teams`, payload).pipe(map(response => response.data));
	}

	getTeamById(teamId: string): Observable<ITeam> {
		return this.baseHttpService.get<IBase<ITeam>>(`teams/${teamId}`).pipe(map(response => response.data));
	}

	getUserCountsForTeams(filters: ICustomFilters = {}): Observable<IData<ITeamUsersCount>> {
		return this.baseHttpService
			.get<IBase<IData<ITeamUsersCount>>>(`teams-users-counts`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	getRolesForTeams(filters: ICustomFilters = {}): Observable<IData<ITeamRoles>> {
		return this.baseHttpService
			.get<IBase<IData<ITeamRoles>>>(`team-roles`, setFilter(filters))
			.pipe(map(response => response.data));
	}
}
