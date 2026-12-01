import { formatLocalDateTime } from "@shared/functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterApprovalCommitteeTeams } from "../interfaces/http/IInventoryMasterApprovalCommitteeMembers";

export class InventoryMasterApprovalCommitteeTeamsViewModel extends ConcurrencyRequestV2 {
	name: string;
	team_id: string;
	users: any;
	cost_center: string;

	static mapFromHttpModel(
		httpData: IInventoryMasterApprovalCommitteeTeams
	): InventoryMasterApprovalCommitteeTeamsViewModel {
		const viewData = new InventoryMasterApprovalCommitteeTeamsViewModel();
		viewData.id = httpData.id;
		viewData.name = httpData.name;
		viewData.team_id = httpData.team_id;
		viewData.cost_center = httpData.cost_center;
		viewData.users = httpData.users;

		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;

		return viewData;
	}
}
