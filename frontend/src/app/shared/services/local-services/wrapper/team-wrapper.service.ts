import { EMPTY, Observable, of } from "rxjs";
import { catchError, map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { isArray } from "@shared/functions/utility.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters, ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { IClinic } from "@shared/models/interfaces/http/IClinic";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { ITeam } from "@shared/models/interfaces/http/ITeam";
import { TeamPayload } from "@shared/models/payload/team.payload";
import { TeamViewModel } from "@shared/models/view/team.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { HospitalClinicService } from "@shared/services/global-services/wrapper/hospital-clinic.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { TeamHttpService } from "@shared/services/local-services/http/team-http.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Injectable()
export class TeamWrapperService {
	constructor(
		private teamHttpService: TeamHttpService,
		private hospitalHttpService: HospitalHttpService,
		private clinicHttpService: ClinicHttpService,
		private hospitalClinicService: HospitalClinicService,
		private autocompleteService: AutocompleteService
	) {}

	getAllTeam(filters: ICustomFilters = {}): Observable<IPageableData<TeamViewModel>> {
		return this.teamHttpService.getAllTeam(filters).pipe(
			map(response => {
				const { items, ...pagination } = response;
				const data = items.map(item => TeamViewModel.mapFromHttpModel(item));
				return { items: data, ...pagination };
			})
		);
	}

	getAllTeamAutoComplete(filters: ICustomFilters = {}): Observable<Array<AutoCompleteOption<ITeam>>> {
		return this.autocompleteService.getAutocompleteOptions<ITeam>(this.teamHttpService.getAllTeam(filters), item =>
			AutoCompleteOption.mapData<ITeam>(item, ["idUlid"], ["title"])
		);
	}

	getTeamHospitalName(data: Array<TeamViewModel>): Observable<Array<TeamViewModel>> {
		if (!data || !data?.length) {
			return EMPTY;
		}
		const ids = isArray(data)
			? data.filter(item => item.msoTypeValue === MsoTypeEnum.HOSPITAL).map(item => item.entityId)
			: [];
		const filters: ICommonFilters = { q: { filters: { idUlids: ids } } };
		return this.hospitalClinicService
			.getHospitalClinicOverView<TeamViewModel>(
				this.hospitalHttpService.getHospitalOverview(filters),
				data,
				(item: IHospital | IClinic, value): Array<TeamViewModel> => {
					return value.map(value1 => {
						if (item.idUlid === value1.entityId) {
							value1.entityName = item.title;
						}
						return value1;
					});
				}
			)
			.pipe(catchError(() => of(data)));
	}

	getTeamClinicName(data: Array<TeamViewModel>): Observable<Array<TeamViewModel>> {
		if (!data || !data?.length) {
			return EMPTY;
		}
		const ids = isArray(data)
			? data.filter(item => item.msoTypeValue === MsoTypeEnum.CLINIC).map(item => item.entityId)
			: [];
		const filters: ICommonFilters = { q: { filters: { idUlids: ids } } };
		return this.hospitalClinicService
			.getHospitalClinicOverView<TeamViewModel>(
				this.clinicHttpService.getClinicOverview(filters),
				data,
				(item: IHospital | IClinic, value): Array<TeamViewModel> => {
					return value.map(value1 => {
						if (item.idUlid === value1.entityId) {
							value1.entityName = item.title;
						}
						return value1;
					});
				}
			)
			.pipe(catchError(() => of(data)));
	}

	getUserCountInTeam(data: Array<TeamViewModel>): Observable<Array<TeamViewModel>> {
		if (!data || !data?.length) {
			return EMPTY;
		}
		const ids = Array.isArray(data) ? data.map(item => item.idUlid) : [];
		const filters: ICommonFilters = { q: { filters: { teamIds: ids } } };
		return this.teamHttpService.getUserCountsForTeams(filters).pipe(
			map(response => {
				data.forEach(item => {
					const teamAccess = response?.items.find(countItem => countItem.teamIdUlid === item.idUlid);
					item.userCount = teamAccess ? teamAccess.userAssociationCount : 0;
				});
				return data;
			}),
			catchError(() => of(data))
		);
	}

	getRolesAssociatedWithTeam(data: Array<TeamViewModel>): Observable<Array<TeamViewModel>> {
		if (!data || !data?.length) {
			return EMPTY;
		}
		const ids = Array.isArray(data) ? data.map(item => item.idUlid) : [];
		const filters: ICommonFilters = { q: { filters: { teamIds: ids } } };
		return this.teamHttpService.getRolesForTeams(filters).pipe(
			map(response => {
				data.forEach(item => {
					const teamAccess = response?.items.find(roles => roles.teamIdUlid === item.idUlid);
					if (teamAccess) {
						item.roleChips = Array.isArray(teamAccess.roles)
							? teamAccess.roles.map(role => ({
									id: role.idUlid,
									value: role.title
							  }))
							: [];
					}
				});
				return data;
			}),
			catchError(() => of(data))
		);
	}

	addTeam(payload: TeamPayload): Observable<TeamViewModel> {
		return this.teamHttpService.addTeam(payload).pipe(map(response => TeamViewModel.mapFromHttpModel(response)));
	}

	getTeamById(teamId: string): Observable<TeamViewModel> {
		return this.teamHttpService.getTeamById(teamId).pipe(map(response => TeamViewModel.mapFromHttpModel(response)));
	}

	getTeamCount(filters: ICustomFilters = {}): Observable<number> {
		return this.teamHttpService.getTeamCount(filters);
	}
}
