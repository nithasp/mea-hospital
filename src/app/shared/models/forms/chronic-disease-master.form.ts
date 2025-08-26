import { FormControl, Validators } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { ChronicDiseaseMasterViewModel } from "@shared/models/view/chronic-disease-master.view";

interface IChronicDiseaseMasterForm {
	id: FormControl<number | null> | number | null;
	english_name: FormControl<string> | string;
	regional_name?: FormControl<string | null> | string | null;
	status?: FormControl<number> | number;
}

export class ChronicDiseaseMasterForm implements IChronicDiseaseMasterForm {
	id = new FormControl<number | null>(null);
	english_name = new FormControl<string>("", {
		validators: [Validators.required, Validators.maxLength(20)],
		nonNullable: true
	});
	regional_name = new FormControl<string>("", {
		nonNullable: false
	});
	is_active = new FormControl<number>(1, {
		nonNullable: true
	});
}

export class ChronicDiseaseMasterFormModel extends ProgressStatus implements IChronicDiseaseMasterForm {
	id: number | null;
	english_name: string;
	regional_name: string | null;
	is_active: number;

	static mapFromViewModel(viewData: ChronicDiseaseMasterViewModel): ChronicDiseaseMasterFormModel {
		const formData = new ChronicDiseaseMasterFormModel();
		formData.id = viewData.id;
		formData.english_name = viewData.english_name;
		formData.regional_name = viewData.regional_name;
		formData.is_active = viewData.is_active;
		return formData;
	}
}
