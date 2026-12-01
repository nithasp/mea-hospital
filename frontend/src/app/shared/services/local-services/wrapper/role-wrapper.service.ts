import { EMPTY, Observable, of } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IRole } from "@shared/models/interfaces/http/IRole";
import { RolePayload } from "@shared/models/payload/role.payload";
import { RoleViewModel } from "@shared/models/view/role.view";
import { TeamViewModel } from "@shared/models/view/team.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { RoleHttpService } from "@shared/services/local-services/http/role-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { setValuetoObject } from "@shared/functions";

@Injectable()
export class RoleWrapperService {
	constructor(private roleHttpService: RoleHttpService, private autocompleteService: AutocompleteService) {}

	getRoles(filters: ICustomFilters = {}): Observable<IPageableData<RoleViewModel>> {
		return this.roleHttpService.getRoles(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => RoleViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getRole(roleId: string, filters: ICustomFilters = {}): Observable<RoleViewModel> {
		return this.roleHttpService.getRole(roleId, filters).pipe(
			map(response => {
				return RoleViewModel.mapFromHttpModel(response);
			})
		);
	}

	getRoleCount(filters: ICustomFilters = {}): Observable<number> {
		return this.roleHttpService.getRoleCount(filters);
	}

	addRole(payload: RolePayload): Observable<RoleViewModel> {
		return this.roleHttpService.addRole(payload).pipe(map(response => RoleViewModel.mapFromHttpModel(response)));
	}

	getTeamsForRoles(data: Array<RoleViewModel>): Observable<Array<RoleViewModel>> {
		if (!data || !data?.length) {
			return EMPTY;
		}
		const roleIds = data.map(role => role.roleUlid);
		if (!roleIds.length) {
			return of(data);
		}
		const filters: ICommonFilters = { q: { filters: { roleIds } } };
		return this.roleHttpService.getTeamsForRoles(filters).pipe(
			map(response => {
				data.forEach(role => {
					const teams = response.items.find(teams => teams.roleIdUlid === role.roleUlid)?.teams || [];
					role.teams = teams.map(team => TeamViewModel.mapFromHttpModel(team));
					role.teamChips = role.teams.map(element => {
						return { id: element.idUlid, value: element.teamName };
					});
				});
				return data;
			}),
			catchError(() => of(data))
		);
	}

	getRoleOperationalAreaCount(data: Array<RoleViewModel>): Observable<Array<RoleViewModel>> {
		if (!data || !data?.length) {
			return EMPTY;
		}
		const roleIds = data.map(role => role.roleUlid);
		if (!roleIds.length) {
			return of(data);
		}
		const filters: ICommonFilters = { q: { filters: { roleIds } } };
		return this.roleHttpService.getRoleOperationalAreaCount(filters).pipe(
			map(response => {
				data.forEach(role => {
					const roleAccess = response.items.find(count => count.roleIdUlid === role.roleUlid);
					role.accessCount = roleAccess?.accessCount || 0;
				});
				return data;
			}),
			catchError(() => of(data))
		);
	}

	getRolesAutoCompleteList(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<IRole>>> {
		let selectedOnTop: string[] = [];

		if(!Array.isArray(filters["q"].selectedIdOnTop) && filters["q"].selectedIdOnTop) {
			selectedOnTop = [...filters["q"].selectedIdOnTop.split(",")];
		}

		const filter = setValuetoObject(filters, "q.selectedIdOnTop", selectedOnTop);
		return this.autocompleteService.getAutocompleteOptions<IRole>(this.roleHttpService.getRoles(filter), item =>
			AutoCompleteOption.mapData<IRole>(item, ["idUlid"], ["title"])
		);
	}
}
