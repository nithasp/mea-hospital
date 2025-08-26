import { formatDateTime, getUTCEndOfDay, getUTCStartOfDay } from "@shared/functions/date.functions";
import { RoleFormModel } from "@shared/models/forms/role.form";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { ConcurrencyPayload } from "@shared/models/payload/concurrency.payload";
import { OperationalAreaAccessItemsPayload } from "@shared/models/payload/operational-area.payload";
import { OperationalAreaViewModel } from "@shared/models/view/operational-area-view.model";

export class RolePayload extends ConcurrencyPayload {
	idUlid: string | null;
	title: string;
	startDate: string | null;
	endDate: string | null;
	isActive: boolean;
	reconcileBill: boolean;
	description: string;
	note: string;
	organizationIdUlid: string;
	attachedTeams: IDeletableEntity<string, string>;
	attachedOperationalAreas: IDeletableEntity<OperationalAreaAccessItemsPayload, string>;

	static mapFromFormModel(formData: RoleFormModel): RolePayload {
		let payload = new RolePayload();
		payload.idUlid = formData.roleIdUlid;
		payload.organizationIdUlid = formData.companyId;
		payload.title = formData.roleName;
		payload.startDate = formData.startDate ? getUTCStartOfDay(formData.startDate as string) : null;;
		payload.endDate = formData.endDate ? getUTCEndOfDay(formData.endDate as string) : null;
		payload.isActive = formData.isActive;
		payload.reconcileBill = formData.reconcileBill;
		payload.description = formData.description;
		payload.note = formData.note;
		payload.recordVersion = formData.recordVersion;
		return payload;
	}

	mapTeams(initialTeams: RoleFormModel, updatedFormData: RoleFormModel) {
		const initialTeamsIds = initialTeams?.selectedTeams || [];
		const addedIds = updatedFormData.selectedTeams.filter(teamId => !initialTeamsIds.includes(teamId)) || [];
		const deletedIds = initialTeamsIds.filter(teamId => !updatedFormData.selectedTeams.includes(teamId)) || [];
		this.attachedTeams = { items: addedIds, deletedItems: deletedIds };
	}

	mapOperationalAreaAccess(operationalAreas: OperationalAreaViewModel[]) {
		this.attachedOperationalAreas = { items: [], deletedItems: [] };
		if (Array.isArray(operationalAreas)) {
			operationalAreas.forEach(area => {
				area.tiles.forEach(tile => {
					this.attachedOperationalAreas.items.push(OperationalAreaAccessItemsPayload.mapFromViewModel(tile));
				});
			});
		}
	}
}
