import { FormBuilder, FormControl, Validators } from "@angular/forms";
import { IIpdDoctorProgressNoteTemplateView } from "../view/ipd-doctor-progress-note-template.view";
import { inject } from "@angular/core";

export interface IIpdDoctorProgressNoteTemplateForm {
	id: FormControl<number | null>;
	subjective: FormControl<string | null>;
	objective: FormControl<string | null>;
	assessment: FormControl<string | null>;
	plan: FormControl<string | null>;
	doctorUuid: FormControl<string | null>;
	hospitalUuid: FormControl<string | null>;
	templateTitle: FormControl<string | null>;
}

export class IpdDoctorProgressNoteTemplateFormModel implements IIpdDoctorProgressNoteTemplateForm {
	id: FormControl<number | null> = new FormControl(null);
	subjective: FormControl<string | null> = new FormControl(null, Validators.required);
	objective: FormControl<string | null> = new FormControl(null, Validators.required);
	assessment: FormControl<string | null> = new FormControl(null, Validators.required);
	plan: FormControl<string | null> = new FormControl(null, Validators.required);
	doctorUuid: FormControl<string | null> = new FormControl(null);
	hospitalUuid: FormControl<string | null> = new FormControl(null);
	templateTitle: FormControl<string | null> = new FormControl(null, Validators.required);

	constructor() {}

	static mapFromViewModel(viewData: IIpdDoctorProgressNoteTemplateView): IIpdDoctorProgressNoteTemplateForm {
		const formData: IIpdDoctorProgressNoteTemplateForm = new IpdDoctorProgressNoteTemplateFormModel();

		formData.id.setValue(viewData.id);
		formData.subjective.setValue(viewData.subjective);
		formData.objective.setValue(viewData.objective);
		formData.assessment.setValue(viewData.assessment);
		formData.plan.setValue(viewData.plan);
		formData.doctorUuid.setValue(viewData.doctorUuid);
		formData.hospitalUuid.setValue(viewData.hospitalUuid);
		formData.templateTitle.setValue(viewData.templateTitle);

		return formData;
	}
}
