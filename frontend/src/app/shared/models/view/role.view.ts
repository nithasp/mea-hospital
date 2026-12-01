import { formatDate } from "@shared/functions/date.functions";
import { isArray } from "@shared/functions/utility.functions";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IRole } from "@shared/models/interfaces/http/IRole";
import { SubOperationalAreaViewModel } from "@shared/models/view/operational-area-view.model";
import { TeamViewModel } from "@shared/models/view/team.view";
import { IChipSet } from "@ui/chips/chips.interfaces";

export class RoleViewModel extends ConcurrencyRequest {
	roleId: string;
	roleName: string;
	roleUlid: string;
	startDate: string | null;
	endDate: string | null;
	accessCount?: number;
	isActive: boolean;
	isAccess?: boolean;
	status: boolean;
	organizationIdUlid: string;
	description: string;
	note: string;
	teams: TeamViewModel[];
	teamChips: IChipSet[];
	attachedOAs: SubOperationalAreaViewModel[];
  reconcileBill: boolean;

	static mapFromHttpModel(httpData: IRole): RoleViewModel {
		const viewData = new RoleViewModel();
		viewData.organizationIdUlid = httpData.organizationIdUlid;
		viewData.roleId = httpData.id;
		viewData.roleUlid = httpData.idUlid;
		viewData.roleName = httpData.title;
		viewData.startDate = httpData.startDate ? formatDate(httpData.startDate) : null;
		viewData.endDate = httpData.endDate ? formatDate(httpData.endDate) : null;
		viewData.isActive = httpData.isActive;
		viewData.description = httpData.description;
		viewData.note = httpData.note;
		viewData.teams = isArray(httpData.attachedTeams)
			? httpData.attachedTeams.map(team => TeamViewModel.mapFromHttpModel(team))
			: [];
		viewData.teamChips = viewData.teams.map(element => {
			return { id: element.idUlid, value: element.teamName };
		});
		viewData.attachedOAs = isArray(httpData.attachedOas)
			? httpData.attachedOas.map(attachedOA => SubOperationalAreaViewModel.mapFromHttpModel(attachedOA))
			: [];
		viewData.status = httpData.status;
		viewData.recordVersion = httpData.recordVersion;
		viewData.updatedAt = httpData.updatedAt;
		viewData.updatedBy = httpData.updatedBy;
    viewData.reconcileBill = httpData.reconcileBill;
    
		return viewData;
	}
}
