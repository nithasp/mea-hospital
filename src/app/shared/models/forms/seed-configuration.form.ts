import { FormControl, Validators } from "@angular/forms";
import { SeedConfigurationViewModel } from "@shared/models/view/seed-configuration.view";

interface ISeedConfigurationForm {
	idUlid: FormControl<string | null> | string | null;
	title: FormControl<string | null> | string | null;
	templateIdConfiguration: FormControl<string | null> | string | null;
	// seedTemplateId: FormControl<string | null> | string | null;
	displayIdConfiguration: FormControl<string | null> | string | null;
	resetFrequency: FormControl<number | null> | number | null;
	resetFrequencyUnit: FormControl<number | null> | number | null;
	// frequencyUnitId: FormControl<string | null> | string | null;
	isActive: FormControl<boolean | null> | boolean | null;
}

export class SeedConfigurationForm implements ISeedConfigurationForm {
	idUlid = new FormControl<string | null>(null);
	title = new FormControl<string | null>(null);
	templateIdConfiguration = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	// seedTemplateId = new FormControl<string | null>(null, {
	// 	validators: [Validators.required],
	// 	nonNullable: true
	// });
	displayIdConfiguration = new FormControl<string | null>(null, {
		validators: [Validators.required],
		nonNullable: true
	});
	resetFrequency = new FormControl<number | null>(null);
	resetFrequencyUnit = new FormControl<number | null>(null);
	// frequencyUnitId = new FormControl<string | null>(null);
	isActive = new FormControl<boolean | null>(true, { nonNullable: true });
}

export class SeedConfigurationFormModel implements ISeedConfigurationForm {
	idUlid: string | null;
	title: string;
	templateIdConfiguration: string;
	displayIdConfiguration: string;
	resetFrequency: number;
	resetFrequencyUnit: number;
	isActive: boolean;
	static mapFromViewModel(viewData: SeedConfigurationViewModel): SeedConfigurationFormModel {
		const formData = new SeedConfigurationFormModel();
		formData.idUlid = viewData.idUlid;
		formData.title = viewData.title;
		formData.templateIdConfiguration = viewData.templateIdConfiguration;
		formData.displayIdConfiguration = viewData.displayIdConfiguration;
		formData.resetFrequency = viewData.resetFrequency;
		formData.resetFrequencyUnit = viewData.resetFrequencyUnit;
		formData.isActive = viewData.isActive;

		return formData;
	}
}
