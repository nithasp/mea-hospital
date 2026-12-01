import { formatLocalDateTime } from "@shared/functions";

import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IInventoryMasterApprovalCommitteeMembers } from "../interfaces/http/IInventoryMasterApprovalCommitteeMembers";

export class InventoryMasterApprovalCommitteeMemberViewModel extends ConcurrencyRequestV2 {
	override id: number;
	name: string;
	role: string;
	isActive: number;
	// staff_details: any;
	team_id: any[];

	static mapFromHttpModel(
		httpData: IInventoryMasterApprovalCommitteeMembers
	): InventoryMasterApprovalCommitteeMemberViewModel {
		const viewData = new InventoryMasterApprovalCommitteeMemberViewModel();

		viewData.id = httpData.id;
		viewData.name = httpData.name;
		viewData.role = httpData.role;

		viewData.isActive = httpData.isActive;
		// viewData.staff_details = httpData.staff_details;

		viewData.created_at = httpData?.created_at ? formatLocalDateTime(httpData?.created_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.created_by = httpData.created_by;
		viewData.created_by_name = httpData.created_by_name;
		viewData.updated_at = httpData?.updated_at ? formatLocalDateTime(httpData?.updated_at, "DD-MM-YYYY, hh:mm a") : "";
		viewData.updated_by = httpData.updated_by;
		viewData.updated_by_name = httpData.updated_by_name;
		viewData.team_id = httpData.team_id;

		return viewData;
	}
}
