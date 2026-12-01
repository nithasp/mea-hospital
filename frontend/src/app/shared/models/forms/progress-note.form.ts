import { FormControl } from "@angular/forms";
import { ProgressNoteViewModel } from "@shared/models/view/chief-complaint.view";

export interface IProgressNoteForm {
	progressNote: FormControl<string | null> | string | null;
	subjective: FormControl<string | null> | string | null;
	objective: FormControl<string | null> | string | null;
	assessment: FormControl<string | null> | string | null;
	plan: FormControl<string | null> | string | null;
}

export class ProgressNoteForm implements IProgressNoteForm {
	progressNote = new FormControl<string | null>(null);
	subjective = new FormControl<string | null>(null);
	objective = new FormControl<string | null>(null);
	assessment = new FormControl<string | null>(null);
	plan = new FormControl<string | null>(null);
}

export class ProgressNoteFormModel implements IProgressNoteForm {
	progressNote: string;
	subjective: string;
	objective: string;
	assessment: string;
	plan: string;

	static mapFromViewModel(viewData: ProgressNoteViewModel): ProgressNoteFormModel {
		const formData = new ProgressNoteFormModel();
		formData.subjective = viewData?.subjective;
		formData.objective = viewData?.objective;
		formData.assessment = viewData?.assessment;
		formData.plan = viewData?.plan;
		return formData;
	}
}
