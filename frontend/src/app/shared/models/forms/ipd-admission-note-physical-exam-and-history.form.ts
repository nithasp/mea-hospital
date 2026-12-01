import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { DiagnosisForm, DiagnosisFormModel } from "./examination-note.form";
import { IIpdAdmissionNotePhysicalExamAndHistoryView } from "../view/ipd-admission-note-physical-exam-and-history.view";
import { AdmitRequestViewModel } from "../view/admit-request.view";
import { IDiagnosis } from "../interfaces/http/IAdmitRequest";

export interface IIpdAdmissionNotePhysicalExamAndHistoryForm {
	id: FormControl<number | null>;
	admissionDate: FormControl<string | null>;
	admissionTime: FormControl<string | null>;
	vitalSignTemp: FormControl<number | null>;
	vitalSignPr: FormControl<number | null>;
	vitalSignRr: FormControl<number | null>;
	vitalSignBpSystolic: FormControl<number | null>;
	vitalSignBpDiastolic: FormControl<number | null>;
	chiefComplaint: FormControl<string | null>;
	presentIllness: FormControl<string | null>;
	diagnosis: FormArray<FormGroup<DiagnosisForm>>;
	pastHistory: FormControl<string | null>;
	personalHistoryAndFamilyHistory: FormControl<string | null>;
	drugAndSubstanceAllergy: FormControl<string | null>;
	preAdmissionLabAndRadiologyResult: FormControl<string | null>;
	recordBy: FormControl<string | null>;
	recordByName: FormControl<string | null>;
}

export class IpdAdmissionNotePhysicalExamAndHistoryForm implements IIpdAdmissionNotePhysicalExamAndHistoryForm {
	id: FormControl<number | null> = new FormControl(null);
	admissionDate: FormControl<string | null> = new FormControl(null, Validators.required);
	admissionTime: FormControl<string | null> = new FormControl(null, Validators.required);
	vitalSignTemp: FormControl<number | null> = new FormControl(null, Validators.required);
	vitalSignPr: FormControl<number | null> = new FormControl(null, Validators.required);
	vitalSignRr: FormControl<number | null> = new FormControl(null, Validators.required);
	vitalSignBpSystolic: FormControl<number | null> = new FormControl(null, Validators.required);
	vitalSignBpDiastolic: FormControl<number | null> = new FormControl(null, Validators.required);
	chiefComplaint: FormControl<string | null> = new FormControl(null);
	presentIllness: FormControl<string | null> = new FormControl(null);
	diagnosis: FormArray<FormGroup<DiagnosisForm>> = new FormArray<FormGroup<DiagnosisForm>>([]);
	pastHistory: FormControl<string | null> = new FormControl(null);
	personalHistoryAndFamilyHistory: FormControl<string | null> = new FormControl(null);
	drugAndSubstanceAllergy: FormControl<string | null> = new FormControl(null);
	preAdmissionLabAndRadiologyResult: FormControl<string | null> = new FormControl(null);
	recordBy: FormControl<string | null> = new FormControl(null);
	recordByName: FormControl<string | null> = new FormControl(null);

	static mapFromViewModel(
		viewData: IIpdAdmissionNotePhysicalExamAndHistoryView
	): IIpdAdmissionNotePhysicalExamAndHistoryForm {
		const formData: IIpdAdmissionNotePhysicalExamAndHistoryForm = new IpdAdmissionNotePhysicalExamAndHistoryForm();

		formData.id.setValue(viewData.id);
		formData.admissionDate.setValue(viewData.admissionDate);
		formData.admissionTime.setValue(viewData.admissionTime);
		formData.vitalSignTemp.setValue(viewData.temperature);
		formData.vitalSignPr.setValue(viewData.pr);
		formData.vitalSignRr.setValue(viewData.rr);
		formData.vitalSignBpSystolic.setValue(viewData.bpSystolic);
		formData.vitalSignBpDiastolic.setValue(viewData.bpDiastolic);
		formData.chiefComplaint.setValue(viewData.chiefComplaint);
		formData.presentIllness.setValue(viewData.presentIllness);
		formData.diagnosis = (viewData.diagnosis ?? []).length
			? new FormArray(viewData.diagnosis!.map(element => new FormGroup(DiagnosisFormModel.mapFromViewModel(element!))))
			: new FormArray<FormGroup<DiagnosisForm>>([]);
		formData.pastHistory.setValue(viewData.pastHistory);
		formData.personalHistoryAndFamilyHistory.setValue(viewData.patientFamilyHistory);
		formData.drugAndSubstanceAllergy.setValue(viewData.drugAllergy);
		formData.preAdmissionLabAndRadiologyResult.setValue(viewData.preAdmissionResult);
		formData.recordBy.setValue(viewData.recordedBy);

		return formData;
	}

	static mapDiagnosisFromViewModel(viewData: IDiagnosis): FormGroup<DiagnosisForm> {
		const formData: FormGroup<DiagnosisForm> = new FormGroup<DiagnosisForm>({
			diagnosis_id: new FormControl(viewData.id),
			diagnosis_type_id: new FormControl(null),
			diagnosis_type_name: new FormControl(null),
			medical_parent_name_id: new FormControl(viewData.mas_medical_code_parent_code_id),
			medical_parent_name: new FormControl(viewData.mas_medical_code_parent_code_name),
			medical_code_id: new FormControl(viewData.mas_medical_code_child_id),
			medical_code_name_id: new FormControl(viewData.mas_medical_code_child_code_id),
			medical_code_name: new FormControl(
				viewData.mas_medical_code_child_english_name ?? viewData.mas_medical_code_child_regional_name
			),
			note: new FormControl(""),
			is_locked: new FormControl(false),
			is_favourite: new FormControl(false),
			updated_at: new FormControl(viewData.updated_at),
			updated_by: new FormControl(viewData.updated_by)
		});

		return formData;
	}
}
