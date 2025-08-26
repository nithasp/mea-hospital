import { FormControl, Validators } from "@angular/forms";
import { ITeamLog } from "../../interfaces/http/IHealthTeam";

interface IHealthTeamLogForm {
	healthy_score: FormControl<number | null> | number | null;
	id: FormControl<number | null> | number | null;
	name: FormControl<string | null> | string | null;
	rank: FormControl<number | null> | number | null;
	total: FormControl<number | null> | number | null;
}

export class HealthTeamLogForm implements IHealthTeamLogForm {
	healthy_score = new FormControl<number | null>(null);
	id = new FormControl<number | null>(null);
	name = new FormControl<string | null>(null);
	rank = new FormControl<number | null>(null);
	total = new FormControl<number | null>(null);
}

export class HealthTeamLogFormModel implements IHealthTeamLogForm {
	healthy_score: number;
	id: number;
	name: string;
	rank: number;
	total: number;

	static mapFromViewModel(viewData: ITeamLog): HealthTeamLogFormModel {
		const formData = new HealthTeamLogFormModel();
		formData.healthy_score = viewData.healthy_score;
		formData.id = viewData.id;
		formData.name = viewData.name;
		formData.rank = viewData.rank;
		formData.total = viewData.total;
		return formData;
	}
}
