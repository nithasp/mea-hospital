import { InventoryMasterMembersFormModel } from "../forms/inventory-master-members.form";

export class InventoryMasterApprovalCommitteeAddMemberPayload {
	id?: number;
	name: string;
	role: string;
	user_type: number;
	staff_uuid?: string;
	is_active: number;

	static mapFromFormModel(formData: InventoryMasterMembersFormModel): InventoryMasterApprovalCommitteeAddMemberPayload {
		const payload = new InventoryMasterApprovalCommitteeAddMemberPayload();

		if (formData.id) payload.id = formData.id;
		payload.name = formData.memberName;
		payload.role = formData.memberRole;
		payload.user_type = formData.userType;
		if (formData.staffUuid) payload.staff_uuid = formData.staffUuid;
		payload.is_active = 1;

		return payload;
	}
}

// select to teams member
export class InventoryMasterApprovalCommitteeAddMemberToTeamPayload {
	id: number;
	name?: string;
	team_id?: string;
	cost_center?: string;
	users_list: { id?: number; user_id: number; user_position: number }[] = [];

	static mapFromFormModel(formData: any, edit?: boolean): InventoryMasterApprovalCommitteeAddMemberToTeamPayload {
		const payload = new InventoryMasterApprovalCommitteeAddMemberToTeamPayload();
		if (edit) if (formData.id) payload.id = formData.id;
		if (formData.teamName) payload.name = formData.teamName;
		if (edit) if (formData.team_id) payload.team_id = formData.team_id;
		payload.cost_center = formData.costCenter;

		// Map the users_list
		if (formData.users_list && Array.isArray(formData.users_list)) {
			payload.users_list = formData.users_list.map((user: any) => {
				const userPayload: { user_id: number; user_position: number; id?: number } = {
					user_id: user.user_id,
					user_position: user.user_position
				};
				if (user.id !== undefined && user.id !== null) {
					userPayload.id = user.id;
				}
				return userPayload;
			});
		}

		return payload;
	}
}
