import { FormArray, FormControl, FormGroup } from "@angular/forms";

import { OpdCheckupEyeViewModel } from "../view/opd-checkup.view";
import { AnyCatcher } from "rxjs/internal/AnyCatcher";

interface IEyeVisionForm {
	eye: FormControl<string | null> | string | null;
	va: FormControl<number | null> | number | null;
	va_note: FormControl<string | null> | string | null;
	ph: FormControl<number | null> | number | null;
	ph_note: FormControl<string | null> | string | null;
}

export class EyeVisionForm implements IEyeVisionForm {
	eye = new FormControl<string | null>(null);
	va = new FormControl<number | null>(null);
	va_note = new FormControl<string | null>(null);
	ph = new FormControl<number | null>(null);
	ph_note = new FormControl<string | null>(null);
}

export class EyeVisionFormModel {
	eye: string;
	va: number;
	va_note: string;
	ph: number;
	ph_note: string;

	static mapFromViewModel(viewData: {
		eye: string;
		va: number;
		va_note: string;
		ph: number;
		ph_note: string;
	}): EyeVisionFormModel {
		const formData = new EyeVisionFormModel();

		formData.eye = viewData.eye;
		formData.va = viewData.va;
		formData.va_note = viewData.va_note;
		formData.ph = viewData.ph;
		formData.ph_note = viewData.ph_note;

		return formData;
	}
}

interface IEyePressureForm {
	eye: FormControl<string | null> | string | null;
	pressure: FormControl<number | null> | number | null;
	note: FormControl<string | null> | string | null;
}

export class EyePressureForm implements IEyePressureForm {
	eye = new FormControl<string | null>(null);
	pressure = new FormControl<number | null>(null);
	note = new FormControl<string | null>(null);
}

export class EyePressureFormModel {
	eye: string;
	pressure: number;
	note: string;

	static mapFromViewModel(viewData: { eye: string; pressure: number; note: string }): EyePressureFormModel {
		const formData = new EyePressureFormModel();

		formData.eye = viewData.eye;
		formData.pressure = viewData.pressure;
		formData.note = viewData.note;

		return formData;
	}
}

interface IEyeBasicForm {
	eye: FormControl<string | null> | string | null;
	result: FormControl<number | null> | number | null;
}

export class EyeBasicForm implements IEyeBasicForm {
	eye = new FormControl<string | null>(null);
	result = new FormControl<number | null>(null);
}

export class EyeBasicFormModel {
	eye: string;
	result: number;

	static mapFromViewModel(viewData: { eye: string; result: number }): EyeBasicFormModel {
		const formData = new EyeBasicFormModel();

		formData.eye = viewData.eye;
		formData.result = viewData.result;

		return formData;
	}
}

interface IOpdCheckupEyeForm {
	id: FormControl<number | null> | number | null;

	distance_vision: FormArray<FormGroup<EyeVisionForm>> | string[] | null;
	distance_vision_summary: FormControl<number | null> | number | null;

	near_vision: FormArray<FormGroup<EyeVisionForm>> | string[] | null;
	near_vision_summary: FormControl<number | null> | number | null;

	intermediate_vision: FormArray<FormGroup<EyeVisionForm>> | string[] | null;
	intermediate_vision_summary: FormControl<number | null> | number | null;

	eye_pressure: FormArray<FormGroup<EyePressureForm>> | string[] | null;
	eye_pressure_summary: FormControl<number | null> | number | null;
	eye_pressure_summary_note: FormControl<string | null> | string | null;

	color_blindness: FormArray<FormGroup<EyeBasicForm>> | string[] | null;

	light_perception: FormArray<FormGroup<EyeBasicForm>> | string[] | null;
}

export class OpdCheckupEyeForm implements IOpdCheckupEyeForm {
	id = new FormControl<number | null>(null);

	distance_vision = new FormArray<FormGroup<EyeVisionForm>>([]);
	distance_vision_summary = new FormControl<number | null>(null);

	near_vision = new FormArray<FormGroup<EyeVisionForm>>([]);
	near_vision_summary = new FormControl<number | null>(null);

	intermediate_vision = new FormArray<FormGroup<EyeVisionForm>>([]);
	intermediate_vision_summary = new FormControl<number | null>(null);

	eye_pressure = new FormArray<FormGroup<EyePressureForm>>([]);
	eye_pressure_summary = new FormControl<number | null>(null);
	eye_pressure_summary_note = new FormControl<string | null>(null);

	color_blindness = new FormArray<FormGroup<EyeBasicForm>>([]);

	light_perception = new FormArray<FormGroup<EyeBasicForm>>([]);
}

export class OpdCheckupEyeFormModel {
	id: number;

	distance_vision: EyeVisionFormModel[];
	distance_vision_summary: number;

	near_vision: EyeVisionFormModel[];
	near_vision_summary: number;

	intermediate_vision: EyeVisionFormModel[];
	intermediate_vision_summary: number;

	eye_pressure: EyePressureFormModel[];
	eye_pressure_summary: number;
	eye_pressure_summary_note: string;

	color_blindness: EyeBasicFormModel[];

	light_perception: EyeBasicFormModel[];

	static mapFromViewModel(viewData: OpdCheckupEyeViewModel): OpdCheckupEyeFormModel {
		const formData = new OpdCheckupEyeFormModel();

		formData.id = viewData.id;

		formData.distance_vision_summary = viewData.distance_vision_summary.id;
		formData.near_vision_summary = viewData.near_vision_summary.id;
		formData.intermediate_vision_summary = viewData.intermediate_vision_summary.id;

		formData.eye_pressure_summary = viewData.eye_pressure_summary.id;
		formData.eye_pressure_summary_note = viewData.eye_pressure_summary_note;

		return formData;
	}
}
