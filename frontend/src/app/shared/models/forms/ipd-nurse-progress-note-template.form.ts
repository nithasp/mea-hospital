import { FormControl, Validators } from "@angular/forms";
import { IIpdNurseProgressNoteTemplateView } from "../view/ipd-nurse-progress-note-template.view";

export interface IIpdNurseProgressNoteTemplateForm {
	id: FormControl<number | null>;
	focus: FormControl<string | null>;
	assessment: FormControl<string | null>;
	intervention: FormControl<string | null>;
	evaluation: FormControl<string | null>;
	nurseUuid: FormControl<string | null>;
	hospitalUuid: FormControl<string | null>;
	templateTitle: FormControl<string | null>;
}

export class IpdNurseProgressNoteTemplateFormModel implements IIpdNurseProgressNoteTemplateForm {
	id: FormControl<number | null> = new FormControl(null);
	focus: FormControl<string | null> = new FormControl(null, Validators.required);
	assessment: FormControl<string | null> = new FormControl(null, Validators.required);
	intervention: FormControl<string | null> = new FormControl(null, Validators.required);
	evaluation: FormControl<string | null> = new FormControl(null, Validators.required);
	nurseUuid: FormControl<string | null> = new FormControl(null);
	hospitalUuid: FormControl<string | null> = new FormControl(null);
	templateTitle: FormControl<string | null> = new FormControl(null, Validators.required);

	constructor() {}

	static mapFromViewModel(viewData: IIpdNurseProgressNoteTemplateView): IIpdNurseProgressNoteTemplateForm {
		const formData: IIpdNurseProgressNoteTemplateForm = new IpdNurseProgressNoteTemplateFormModel();

		formData.id.setValue(viewData.id);
		formData.focus.setValue(viewData.focus);
		formData.assessment.setValue(viewData.assessment);
		formData.intervention.setValue(viewData.intervention);
		formData.evaluation.setValue(viewData.evaluation);
		formData.nurseUuid.setValue(viewData.nurseUuid);
		formData.hospitalUuid.setValue(viewData.hospitalUuid);
		formData.templateTitle.setValue(viewData.templateTitle);

		return formData;
	}
}
