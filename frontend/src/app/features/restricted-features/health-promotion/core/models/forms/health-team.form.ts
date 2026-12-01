import { FormControl, Validators } from "@angular/forms";
import { IHealthTeam, IHealthTeamUser } from "../../interfaces/http/ITeam";

interface IHealthTeamForm {
	department: FormControl<string | null> | string | null;
  department_id: FormControl<number | null> | number | null;
	division: FormControl<string | null> | string | null;
  division_id: FormControl<number | null> | number | null;
	id: FormControl<number | null> | number | null;
	picture: FormControl<string | null> | string | null;
	slogan: FormControl<string | null> | string | null;
	team_name: FormControl<string | null> | string | null;
	total_user: FormControl<number | null> | number | null;
	user: FormControl<IHealthTeamUser[] | null> | IHealthTeamUser[] | null;
}

export class HealthTeamForm implements IHealthTeamForm {
	department = new FormControl<string | null>(null);
  department_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	division = new FormControl<string | null>(null);
  division_id = new FormControl<number | null>(null, {
		validators: [Validators.required]
	});
	id = new FormControl<number | null>(null);
	picture = new FormControl<string | null>(null);
	slogan = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	team_name = new FormControl<string | null>(null, {
		validators: [Validators.required]
	});
	total_user = new FormControl<number | null>(null);
	user = new FormControl<IHealthTeamUser[] | null>(null);
}

export class HealthTeamFormModel implements IHealthTeamForm {
	department: string;
  department_id: number;
	division: string;
  division_id: number;
	id: number;
	picture: string;
	slogan: string;
	team_name: string;
	total_user: number;
	user: IHealthTeamUser[];

	static mapFromViewModel(viewData: IHealthTeam): HealthTeamFormModel {
		const formData = new HealthTeamFormModel();
		formData.department = viewData.department;
    formData.department_id = viewData.department_id;
		formData.division = viewData.division;
    formData.division_id = viewData.division_id;
		formData.id = viewData.id;
		formData.picture = viewData.picture;
		formData.slogan = viewData.slogan;
		formData.team_name = viewData.team_name;
		formData.total_user = viewData.total_user;
		formData.user = viewData.user;
		return formData;
	}
}
