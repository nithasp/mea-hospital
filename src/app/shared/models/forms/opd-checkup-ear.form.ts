import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";

import { OpdCheckupEarViewModel, OpdEarHearingLevelViewModel } from "../view/opd-checkup.view";

interface IHearingLossForm {
	ear: FormControl<string | null> | string | null;
	normal: FormControl<number | null> | number | null;
	abnormal: FormControl<number | null> | number | null;
}

export class HearingLossForm implements IHearingLossForm {
	ear = new FormControl<string | null>(null);
	normal = new FormControl<number | null>(null);
	abnormal = new FormControl<number | null>(null);
}

export class HearingLossFormModel {
	ear: string;
	normal: number | null;
	abnormal: number | null;

	static mapFromViewModel(viewData: {
		ear: string;
		normal: number | null;
		abnormal: number | null;
	}): HearingLossFormModel {
		const formData = new HearingLossFormModel();

		formData.ear = viewData.ear;
		formData.normal = viewData.normal;
		formData.abnormal = viewData.abnormal;

		return formData;
	}
}

interface IEarHearingLevelForm {
	frequency_id: FormControl<number | null> | number | null;
	frequency_name: FormControl<string | null> | string | null;
	hearing_left: FormControl<number | null> | number | null;
	hearing_right: FormControl<number | null> | number | null;
	hearing_summary: FormControl<string | null> | string | null;
}

export class EarHearingLevelForm implements IEarHearingLevelForm {
	frequency_id = new FormControl<number | null>(null);
	frequency_name = new FormControl<string | null>(null);
	hearing_left = new FormControl<number | null>(null, [Validators.max(130)]);
	hearing_right = new FormControl<number | null>(null, [Validators.max(130)]);
	hearing_summary = new FormControl<string | null>(null);
}

export class EarHearingLevelFormModel {
	frequency_id: number;
	frequency_name: string;
	hearing_left: number | null;
	hearing_right: number | null;
	hearing_summary: string;

	static mapFromViewModel(viewData: OpdEarHearingLevelViewModel): EarHearingLevelFormModel {
		const formData = new EarHearingLevelFormModel();

		formData.frequency_id = viewData.frequency.id;
		formData.frequency_name = viewData.frequency.name;
		formData.hearing_left = viewData.hearing_left;
		formData.hearing_right = viewData.hearing_right;
		formData.hearing_summary = viewData.hearing_summary;

		return formData;
	}
}

interface IOpdCheckupEarForm {
  id: FormControl<number | null> | number | null;
	hearing_level: FormArray<FormGroup<EarHearingLevelForm>> | string[] | null;
	hearing_loss: FormArray<FormGroup<HearingLossForm>> | string[] | null;
	hearing_loss_summary: FormControl<number | null> | number | null;
	ear_note: FormControl<string | null> | string | null;
	hearing_loss_comparison: FormControl<boolean | null> | boolean | null;
}

export class OpdCheckupEarForm implements IOpdCheckupEarForm {
  id = new FormControl<number | null>(null);
	hearing_level = new FormArray<FormGroup<EarHearingLevelForm>>([]);
	hearing_loss = new FormArray<FormGroup<HearingLossForm>>([]);
	hearing_loss_summary = new FormControl<number | null>(null);
	ear_note = new FormControl<string | null>(null);
	hearing_loss_comparison = new FormControl<boolean | null>(null);
}

export class OpdCheckupEarFormModel {
  id: number;
	hearing_level: EarHearingLevelFormModel[];
	hearing_loss: HearingLossFormModel[];
	hearing_loss_summary: number;
	ear_note: string;
	hearing_loss_comparison: boolean;

	static mapFromViewModel(viewData: OpdCheckupEarViewModel): OpdCheckupEarFormModel {
		const formData = new OpdCheckupEarFormModel();

    formData.id = viewData.id;
		formData.hearing_loss_summary = viewData.hearing_loss_summary.id;
		formData.ear_note = viewData.ear_note;

		formData.hearing_loss_comparison = !!viewData.hearing_loss_comparison;

		return formData;
	}
}
