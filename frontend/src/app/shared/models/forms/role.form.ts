import { FormControl, Validators } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { RoleViewModel } from "@shared/models/view/role.view";
import { TeamViewModel } from "@shared/models/view/team.view";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

interface IRoleForm {
	roleIdUlid: FormControl<string | null> | string | null;
	companyId: FormControl<string | null> | string | null;
	roleName: FormControl<string> | string;
	isActive: FormControl<boolean | null> | boolean | null;
	reconcileBill: FormControl<boolean | null> | boolean | null;
	startDate: FormControl<string | null> | string | null;
	endDate: FormControl<string | null> | string | null;
	description: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	selectedTeams: FormControl<Array<string>> | Array<string>;
	teamChips: FormControl<Array<AutoCompleteOption<TeamViewModel>>> | Array<AutoCompleteOption<TeamViewModel>>;
	recordVersion?: FormControl<number | null> | number;
}

export class RoleForm implements IRoleForm {
	roleIdUlid = new FormControl<string | null>(null);
	companyId = new FormControl<string>("", { nonNullable: true });
	roleName = new FormControl<string>("", {
		validators: [Validators.required],
		nonNullable: true
	});
	isActive = new FormControl<boolean | null>(true, [Validators.required]);
	reconcileBill = new FormControl<boolean | null>(false, [Validators.required]);
	startDate = new FormControl<string | null>(null);
	endDate = new FormControl<string | null>(null);
	description = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	selectedTeams = new FormControl<Array<string>>([], { nonNullable: true });
	teamChips = new FormControl<Array<AutoCompleteOption<TeamViewModel>>>([], {
		nonNullable: true
	});
	recordVersion = new FormControl<number | null>(null);
}

export class RoleFormModel extends ProgressStatus implements IRoleForm {
	companyId: string;
	roleIdUlid: string | null;
	roleName: string;
	isActive: boolean;
	reconcileBill: boolean;
	startDate: string | null;
	endDate: string | null;
	description: string;
	note: string;
	selectedTeams: Array<string>;
	teamChips: Array<AutoCompleteOption<TeamViewModel>>;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: RoleViewModel): RoleFormModel {
		const formData = new RoleFormModel();
		formData.companyId = viewData.organizationIdUlid;
		formData.roleIdUlid = viewData.roleUlid;
		formData.roleName = viewData.roleName;
		formData.isActive = viewData.isActive;
		formData.reconcileBill = viewData.reconcileBill;
		formData.startDate = viewData.startDate;
		formData.endDate = viewData.endDate;
		formData.description = viewData.description;
		formData.note = viewData.note;
		formData.recordVersion = viewData.recordVersion;
		formData.selectedTeams = viewData.teamChips.map(value => value.id) as string[];
		formData.teamChips = viewData.teamChips.map(value => {
			return { id: value.id, value: value.value };
		}) as [];
		return formData;
	}
}
