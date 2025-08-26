import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { IIpdDoctorProgressNoteView } from "../view/ipd-doctor-progress-note.view";

export interface IIpdDoctorProgressNotesForm {
	notes: FormArray<FormGroup<IIpdDoctorProgressNoteForm>>;
}

export interface IIpdDoctorProgressNoteForm {
	id: FormControl<number | null>;
	subjective: FormControl<string | null>;
	objective: FormControl<string | null>;
	assessment: FormControl<string | null>;
	plan: FormControl<string | null>;
	patientId: FormControl<string | null>;
	patientUuid: FormControl<string | null>;
	doctorName: FormControl<string | null>;
	doctorUuid: FormControl<string | null>;
	hospitalUuid: FormControl<string | null>;
	admissionNumber: FormControl<string | null>;
	progressNoteTime: FormControl<string | null>;
	progressNoteDate: FormControl<string | null>;
}

export class IpdDoctorProgressNoteFormModel implements IIpdDoctorProgressNoteForm {
	id: FormControl<number | null> = new FormControl(null);
	subjective: FormControl<string | null> = new FormControl(null);
	objective: FormControl<string | null> = new FormControl(null);
	assessment: FormControl<string | null> = new FormControl(null);
	plan: FormControl<string | null> = new FormControl(null);
	patientId: FormControl<string | null> = new FormControl(null);
	patientUuid: FormControl<string | null> = new FormControl(null);
	doctorName: FormControl<string | null> = new FormControl(null);
	doctorUuid: FormControl<string | null> = new FormControl(null);
	hospitalUuid: FormControl<string | null> = new FormControl(null);
	admissionNumber: FormControl<string | null> = new FormControl(null);
	progressNoteTime: FormControl<string | null> = new FormControl(null, Validators.required);
	progressNoteDate: FormControl<string | null> = new FormControl(null);

	static mapFromViewModel(viewData: IIpdDoctorProgressNoteView): IIpdDoctorProgressNoteForm {
		const formData: IIpdDoctorProgressNoteForm = new IpdDoctorProgressNoteFormModel();

		formData.id.setValue(viewData.id);
		formData.subjective.setValue(viewData.subjective);
		formData.objective.setValue(viewData.objective);
		formData.assessment.setValue(viewData.assessment);
		formData.plan.setValue(viewData.plan);
		formData.patientId.setValue(viewData.patientId);
		formData.patientUuid.setValue(viewData.patientUuid);
		formData.doctorName.setValue(viewData.created_by_name ?? null);
		formData.doctorUuid.setValue(viewData.doctorUuid);
		formData.hospitalUuid.setValue(viewData.hospitalUuid);
		formData.admissionNumber.setValue(viewData.admissionNumber);
		formData.progressNoteTime.setValue(viewData.progressNoteTime);
		formData.progressNoteDate.setValue(viewData.progressNoteDate);

		return formData;
	}
}

export class IpdDoctorProgressNotesFormModel implements IIpdDoctorProgressNotesForm {
	notes: FormArray<FormGroup<IIpdDoctorProgressNoteForm>> = new FormArray<FormGroup<IIpdDoctorProgressNoteForm>>([]);

	static mapFromViewModel(viewDataList: Array<IIpdDoctorProgressNoteView>): IIpdDoctorProgressNotesForm {
		const formArrayData: FormArray<FormGroup<IIpdDoctorProgressNoteForm>> = new FormArray<
			FormGroup<IIpdDoctorProgressNoteForm>
		>([]);

		for (const viewData of viewDataList) {
			formArrayData.push(new FormGroup(IpdDoctorProgressNoteFormModel.mapFromViewModel(viewData)));
		}

		return {
			notes: formArrayData
		};
	}
}
