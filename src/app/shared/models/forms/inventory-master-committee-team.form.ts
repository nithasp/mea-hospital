import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

export interface IInventoryMasterCommitteeTeamForm {
	id: FormControl<number | null>;
	team_id: FormControl<string | null>;
	teamName: FormControl<string | null>;
	users_list: FormControl<any |null>;
	costCenter:FormControl<string | null>;
}

export class InventoryMasterCommitteeTeamForm implements IInventoryMasterCommitteeTeamForm {
	id = new FormControl<number | null>(null);
	team_id = new FormControl<string | null>(null);
	teamName = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	users_list = new FormControl<any | null>([]);
	costCenter = new FormControl<string | null>(null);
}

export class InventoryMasterCommitteeTeamFormModel {
	id: number;
	team_id?: number;
	teamName: string | null;
	users_list: any[] | null;
	costCenter: number |null;

	static mapFromViewModel(viewData: any): InventoryMasterCommitteeTeamFormModel {
		const formData = new InventoryMasterCommitteeTeamFormModel();

		formData.id = viewData.id;
		if(viewData.team_id) formData.team_id = viewData.team_id;
		formData.teamName = viewData.teamName;
		formData.users_list = viewData.users_list;
		formData.costCenter = viewData.costCenter;

		return formData;
	}
}
