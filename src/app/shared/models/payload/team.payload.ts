import { TeamFormModel } from "@shared/models/forms/team.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";

export class TeamPayload extends ConcurrencyPayload {
	idUlid: string | null;
	id: string | null;
	title: string;
	description: string | null;
	note: string | null;
	msoIdUlid: string | null;
	attachedRoles: IDeletableEntity<string, string>;
	attachedUsers: IDeletableEntity<string, string>;

	static mapFromFormModel(formData: TeamFormModel): TeamPayload {
		const payload = new TeamPayload();
		payload.idUlid = formData.idUlid;
		payload.id = formData.teamID;
		payload.title = formData.teamName;
		payload.msoIdUlid = formData.entityId;
		payload.note = formData.note;
		payload.description = formData.description;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}

	mapRolesForTeam(initialRoleIds: string[], updatedRoleIds: string[]) {
		const initialRoles = initialRoleIds || [];
		const updatedRoles = updatedRoleIds || [];
		const items = updatedRoles.filter(role => !initialRoles.includes(role));
		const deletedItems = initialRoles.filter(role => !updatedRoles.includes(role));
		this.attachedRoles = { items, deletedItems };
	}

	mapUsersForTeam(initialUserIds: string[], updatedUserIds: string[]) {
		const initialUsers = initialUserIds || [];
		const updatedUsers = updatedUserIds || [];
		const items = updatedUsers.filter(userId => !initialUsers.includes(userId));
		const deletedItems = initialUsers.filter(userId => !updatedUsers.includes(userId));
		this.attachedUsers = { items, deletedItems };
	}
}
