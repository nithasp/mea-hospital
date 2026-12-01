import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { IIpdNurseProgressNoteView } from "../view/ipd-nurse-progress-note.view";

export interface IIpdNurseProgressNotesForm {
	notes: FormArray<FormGroup<IIpdNurseProgressNoteForm>>;
}

export interface IIpdNurseProgressNoteForm {
	id: FormControl<number | null>;
	focus: FormControl<string | null>;
	assessment: FormControl<string | null>;
	intervention: FormControl<string | null>;
	evaluation: FormControl<string | null>;
	patientUuid: FormControl<string | null>;
	nurseUuid: FormControl<string | null>;
	nurseName: FormControl<string | null>;
	nurseUpdateByName: FormControl<string | null>;
	hospitalUuid: FormControl<string | null>;
	admissionNumber: FormControl<string | null>;
	progressNoteTime: FormControl<string | null>;
	progressNoteDate: FormControl<string | null>;
}

export class IpdNurseProgressNoteFormModel implements IIpdNurseProgressNoteForm {
	id: FormControl<number | null> = new FormControl(null);
	focus: FormControl<string | null> = new FormControl(null);
	assessment: FormControl<string | null> = new FormControl(null);
	intervention: FormControl<string | null> = new FormControl(null);
	evaluation: FormControl<string | null> = new FormControl(null);
	patientUuid: FormControl<string | null> = new FormControl(null);
	nurseUuid: FormControl<string | null> = new FormControl(null);
	nurseName: FormControl<string | null> = new FormControl(null);
	nurseUpdateByName: FormControl<string | null> = new FormControl(null);
	hospitalUuid: FormControl<string | null> = new FormControl(null);
	admissionNumber: FormControl<string | null> = new FormControl(null);
	progressNoteTime: FormControl<string | null> = new FormControl(null, Validators.required);
	progressNoteDate: FormControl<string | null> = new FormControl(null);

	static mapFromViewModel(viewData: IIpdNurseProgressNoteView): IIpdNurseProgressNoteForm {
		const formData: IIpdNurseProgressNoteForm = new IpdNurseProgressNoteFormModel();

		formData.id.setValue(viewData.id);
		formData.focus.setValue(viewData.focus);
		formData.assessment.setValue(viewData.assessment);
		formData.intervention.setValue(viewData.intervention);
		formData.evaluation.setValue(viewData.evaluation);
		formData.patientUuid.setValue(viewData.patientUuid);
		formData.nurseUuid.setValue(viewData.nurseUuid);
		formData.nurseName.setValue(viewData.created_by_name ?? null);
		formData.nurseUpdateByName.setValue(viewData.updated_by_name ?? null);
		formData.hospitalUuid.setValue(viewData.hospitalUuid);
		formData.admissionNumber.setValue(viewData.admissionNumber);
		formData.progressNoteTime.setValue(viewData.progressNoteTime);
		formData.progressNoteDate.setValue(viewData.progressNoteDate);

		return formData;
	}
}

export class IpdNurseProgressNotesFormModel implements IIpdNurseProgressNotesForm {
	notes: FormArray<FormGroup<IIpdNurseProgressNoteForm>> = new FormArray<FormGroup<IIpdNurseProgressNoteForm>>([]);

	static mapFromViewModel(viewDataList: Array<IIpdNurseProgressNoteView>): IIpdNurseProgressNotesForm {
		const formArrayData: FormArray<FormGroup<IIpdNurseProgressNoteForm>> = new FormArray<
			FormGroup<IIpdNurseProgressNoteForm>
		>([]);

		for (const viewData of viewDataList) {
			formArrayData.push(new FormGroup(IpdNurseProgressNoteFormModel.mapFromViewModel(viewData)));
		}

		return {
			notes: formArrayData
		};
	}
}
