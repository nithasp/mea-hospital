import { FormControl, Validators } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { RoleViewModel } from "@shared/models/view/role.view";
import { TeamViewModel } from "@shared/models/view/team.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

interface ITeamForm {
	idUlid?: FormControl<string | null> | string | null;
	teamID: FormControl<string | null> | string | null;
	teamName: FormControl<string | null> | string;
	entityId?: FormControl<string | null> | string | null;
	entityName?: FormControl<string | null> | string | null;
	msoTypeId: FormControl<number | null> | number | null;
	msoTypeValue: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	description: FormControl<string | null> | string | null;
	recordVersion?: FormControl<number | null> | number;
	role: FormControl<Array<string>> | Array<string>;
	roleChips: FormControl<Array<AutoCompleteOption<RoleViewModel>>> | Array<AutoCompleteOption<RoleViewModel>>;
}

export class TeamForm implements ITeamForm {
	idUlid = new FormControl<string | null>(null);
	teamID = new FormControl<string | null>(null, {
		nonNullable: true
	});
	teamName = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	entityId = new FormControl<string | null>(null, [Validators.required]);
	entityName = new FormControl<string | null>(null);
	msoTypeId = new FormControl<number | null>(null);
	msoTypeValue = new FormControl<string | null>("");
	note = new FormControl<string | null>("");
	description = new FormControl<string | null>("");
	recordVersion = new FormControl<number | null>(null);
	role = new FormControl<Array<string>>([], {
		nonNullable: true
	});
	roleChips = new FormControl<Array<AutoCompleteOption<RoleViewModel>>>([], {
		nonNullable: true
	});
}

export class TeamFormModel extends ProgressStatus implements ITeamForm, IConcurrencyRequest {
	idUlid: string | null;
	teamID: string | null;
	teamName: string;
	entityId: string | null;
	entityName: string | null;
	msoTypeId: number | null;
	msoTypeValue: string | null;
	note: string | null;
	description: string | null;
	role: Array<string>;
	roleChips: Array<AutoCompleteOption<RoleViewModel>>;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: TeamViewModel): TeamFormModel {
		const formData = new TeamFormModel();
		formData.idUlid = viewData.idUlid;
		formData.teamID = viewData.teamID;
		formData.teamName = viewData.teamName;
		formData.entityId = viewData.entityId;
		formData.entityName = viewData.entityName;
		formData.msoTypeId = viewData.msoTypeId;
		formData.msoTypeValue = viewData.msoTypeValue;
		formData.note = viewData.note;
		formData.role = viewData.role.map(role => role.roleUlid);
		formData.roleChips = viewData.role.map(role => ({ id: role.roleUlid, value: role.roleName, data: role }));
		formData.description = viewData.description;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
