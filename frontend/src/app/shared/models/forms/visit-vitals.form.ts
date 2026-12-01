import { FormControl, FormGroup } from "@angular/forms";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { uuIdv4 } from "@shared/functions/utility.functions";
import { VitalsView } from "@shared/models/view/vitals.view";
import { customRangeValidator } from "@shared/validators/range-validator";

export interface IVitalBaseForm {
	id: FormControl<string | number | null> | string | null | number;
	unit: FormControl<number | null> | number | null;
	value: FormControl<string | number | null> | string | number | null;
	type: FormControl<number | null> | number | null;
}

export class VitalBaseFormGroup implements IVitalBaseForm {
	id = new FormControl<string | number | null>(null);
	unit = new FormControl<number | null>(null);
	value = new FormControl<string | number | null>(null);
	type = new FormControl<number | null>(null);
}

export class VitalBaseFormDataModel implements IVitalBaseForm {
	id: string | null | number;
	unit: number | null;
	value: string | number | null;
	type: number | null;

	static mapFromViewModel(vital: VitalsView) {
		const formDataModel = new VitalBaseFormDataModel();

		formDataModel.id = vital.id;
		formDataModel.unit = vital.vitalUnit?.idInt;
		formDataModel.value = vital.vitalValue;
		formDataModel.type = vital.vitalType?.idInt;

		return formDataModel;
	}
}

export interface IVitalCircumferenceForm {
	waist: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	head: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	chest: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
}

export class VitalCircumferenceFormModel implements IVitalCircumferenceForm {
	waist = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup());
	head = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup());
	chest = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup());
}

export class VitalCircumferenceFormDataModel implements IVitalCircumferenceForm {
	waist: VitalBaseFormDataModel;
	head: VitalBaseFormDataModel;
	chest: VitalBaseFormDataModel;

	static mapFromViewModel(data: {
		waist: VitalsView;
		head: VitalsView;
		chest: VitalsView;
	}): VitalCircumferenceFormDataModel {
		const formData = new VitalCircumferenceFormDataModel();

		formData.head = VitalBaseFormDataModel.mapFromViewModel(data.head);
		formData.waist = VitalBaseFormDataModel.mapFromViewModel(data.waist);
		formData.chest = VitalBaseFormDataModel.mapFromViewModel(data.chest);

		return formData;
	}
}

export interface IVitalHeightWeightForm {
	height: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	weight: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	bmi: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	bsa: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
}

export class VitalHeightWeightFormModel implements IVitalHeightWeightForm {
	height = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup());
	weight = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup());
	bmi = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup());
	bsa = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup());
}

export class VitalHeightWeightFormDataModel implements IVitalHeightWeightForm {
	height: VitalBaseFormDataModel;
	weight: VitalBaseFormDataModel;
	bmi: VitalBaseFormDataModel;
	bsa: VitalBaseFormDataModel;

	static mapFromViewModel(data: {
		height: VitalsView;
		weight: VitalsView;
		bmi: VitalsView;
		bsa: VitalsView;
	}): VitalHeightWeightFormDataModel {
		const formData = new VitalHeightWeightFormDataModel();
		formData.height = VitalBaseFormDataModel.mapFromViewModel(data.height);
		formData.weight = VitalBaseFormDataModel.mapFromViewModel(data.weight);
		formData.bmi = VitalBaseFormDataModel.mapFromViewModel(data.bmi);
		formData.bsa = VitalBaseFormDataModel.mapFromViewModel(data.bsa);
		return formData;
	}
}

// ----------- Vitals Basic Form

export interface IVitalBasicForm {
	groupId: FormControl<string | null> | string | null;
	idUlid: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	isNoteAdded: FormControl<boolean> | boolean;
	dateTime: FormControl<string | null> | string | null;
	vitals: FormGroup<VitalsFormModel> | VitalsFormDataModel;
}

export class VitalBasicFormModel implements IVitalBasicForm {
	groupId = new FormControl<string | null>(uuIdv4());
	idUlid = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	isNoteAdded = new FormControl<boolean>(false, { nonNullable: true });
	dateTime = new FormControl<string | null>(getCurrentDateTime());
	vitals = new FormGroup(new VitalsFormModel());
}

export class VitalBasicFormDataModel implements IVitalBasicForm {
	groupId: string | null;
	idUlid: string | null;
	note: string | null;
	isNoteAdded: boolean;
	dateTime: string | null;
	vitals: VitalsFormDataModel;
}

export interface IVitalsForm {
	systolic: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	diastolic: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	map: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	temperature: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	pulseRate: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	respiratoryRate: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
	o2Sat: FormGroup<VitalBaseFormGroup> | VitalBaseFormDataModel;
}

export class VitalsFormModel implements IVitalsForm {
	diastolic = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup(), {
		validators: customRangeValidator("value", 0, 200)
	});
	systolic = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup(), {
		validators: customRangeValidator("value", 0, 300)
	});
	map = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup());
	o2Sat = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup(), {
		validators: customRangeValidator("value", 0, 100)
	});
	pulseRate = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup(), {
		validators: customRangeValidator("value", 0, 300)
	});
	respiratoryRate = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup(), {
		validators: customRangeValidator("value", 0, 100)
	});
	temperature = new FormGroup<VitalBaseFormGroup>(new VitalBaseFormGroup(), {
		validators: customRangeValidator("value", 0.0, 45.0)
	});
}

export class VitalsFormDataModel implements IVitalsForm {
	systolic: VitalBaseFormDataModel;
	diastolic: VitalBaseFormDataModel;
	map: VitalBaseFormDataModel;
	o2Sat: VitalBaseFormDataModel;
	pulseRate: VitalBaseFormDataModel;
	respiratoryRate: VitalBaseFormDataModel;
	temperature: VitalBaseFormDataModel;
}
