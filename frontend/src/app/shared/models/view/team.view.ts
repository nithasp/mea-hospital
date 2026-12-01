import { isArray } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { ITeam } from "@shared/models/interfaces/http/ITeam";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { RoleViewModel } from "@shared/models/view/role.view";
import { IChipSet } from "@ui/chips/chips.interfaces";

export class TeamViewModel extends ConcurrencyRequest {
	idUlid: string;
	teamID: string;
	teamName: string;
	entityId: string;
	entityName: string;
	entityProfilePicPath: string;
	msoTypeId: number;
	msoTypeValue: string;
	description: string;
	note: string;
	roleCount?: number;
	userCount?: number;
	users: AppUserViewModel[];
	role: RoleViewModel[];
	roleChips: IChipSet[];

	static mapFromHttpModel(httpData: ITeam): TeamViewModel {
		const viewData = new TeamViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.teamID = httpData.id;
		viewData.teamName = httpData.title;
		viewData.entityName = httpData.msoTitle;
		viewData.entityProfilePicPath = httpData.msoProfilePicPath;
		viewData.entityId = httpData.msoIdUlid;
		if (httpData.msoType) {
			viewData.msoTypeId = httpData.msoType.idInt;
			viewData.msoTypeValue = httpData.msoType.label;
		}
		viewData.users = Array.isArray(httpData.attachedUsers)
			? httpData.attachedUsers.map(user => AppUserViewModel.mapFromHttpModel(user))
			: [];
		viewData.role = isArray(httpData.attachedRoles)
			? httpData.attachedRoles.map(team => RoleViewModel.mapFromHttpModel(team))
			: [];
		viewData.roleChips = viewData.role.map(role => ({ id: role.roleUlid, value: role.roleName }));
		viewData.description = httpData.description;
		viewData.note = httpData.note;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedBy = httpData.updatedBy;
		viewData.updatedAt = httpData.updatedAt;
		return viewData;
	}
}
