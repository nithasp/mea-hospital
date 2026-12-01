import { FormControl, FormGroup } from "@angular/forms";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { uuIdv4 } from "@shared/functions/utility.functions";
import { VitalsView } from "@shared/models/view/vitals.view";
import { customRangeValidator } from "@shared/validators/range-validator";

export interface IAnesthetistRecoveryScoreSecondBaseForm {
	id: FormControl<string | number | null> | string | null | number;
	unit: FormControl<number | null> | number | null;
	value: FormControl<string | number | null> | string | number | null;
	type: FormControl<number | null> | number | null;
}

export class AnesthetistRecoveryScoreSecondBaseFormGroup implements IAnesthetistRecoveryScoreSecondBaseForm {
	id = new FormControl<string | number | null>(null);
	unit = new FormControl<number | null>(null);
	value = new FormControl<string | number | null>(null);
	type = new FormControl<number | null>(null);
}

export class AnesthetistRecoveryScoreSecondBaseFormDataModel implements IAnesthetistRecoveryScoreSecondBaseForm {
	id: string | null | number;
	unit: number | null;
	value: string | number | null;
	type: number | null;

	static mapFromViewModel(vital: VitalsView) {
		const formDataModel = new AnesthetistRecoveryScoreSecondBaseFormDataModel();

		formDataModel.id = vital.id;
		formDataModel.unit = vital.vitalUnit?.idInt;
		formDataModel.value = vital.vitalValue;
		formDataModel.type = vital.vitalType?.idInt;

		return formDataModel;
	}
}

// ----------- Vitals Basic Form

export interface IAnesthetistRecoveryScoreSecondBasicForm {
	groupId: FormControl<string | null> | string | null;
	idUlid: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	isNoteAdded: FormControl<boolean> | boolean;
	dateTime: FormControl<string | null> | string | null;
	vitals: FormGroup<AnesthetistRecoveryScoreSecondFormModel>;
}

export class AnesthetistRecoveryScoreSecondBasicFormModel implements IAnesthetistRecoveryScoreSecondBasicForm {
	groupId = new FormControl<string | null>(uuIdv4());
	idUlid = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	isNoteAdded = new FormControl<boolean>(false, { nonNullable: true });
	dateTime = new FormControl<string | null>(getCurrentDateTime());
	vitals = new FormGroup(new AnesthetistRecoveryScoreSecondFormModel());
}

export class AnesthetistRecoveryScoreSecondBasicFormDataModel implements IAnesthetistRecoveryScoreSecondBasicForm {
	groupId: string | null;
	idUlid: string | null;
	note: string | null;
	isNoteAdded: boolean;
	dateTime: string | null;
	vitals: any;
}

export interface IAnesthetistRecoveryScoreSecondForm {
	time: FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>;
	nausea: FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>;
	pain: FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>;
	bleeding: FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>;
	rn: FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>;
	total: FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>;
}

export class AnesthetistRecoveryScoreSecondFormModel implements IAnesthetistRecoveryScoreSecondForm {
	time: FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup> =
		new FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>(new AnesthetistRecoveryScoreSecondBaseFormGroup());
	nausea = new FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>(
		new AnesthetistRecoveryScoreSecondBaseFormGroup(),
		{
			validators: customRangeValidator("value", 0, 200)
		}
	);
	pain = new FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>(new AnesthetistRecoveryScoreSecondBaseFormGroup(), {
		validators: customRangeValidator("value", 0, 200)
	});
	bleeding = new FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>(
		new AnesthetistRecoveryScoreSecondBaseFormGroup(),
		{
			validators: customRangeValidator("value", 0, 200)
		}
	);
	rn = new FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>(new AnesthetistRecoveryScoreSecondBaseFormGroup(), {
		validators: customRangeValidator("value", 0, 200)
	});
	total = new FormGroup<AnesthetistRecoveryScoreSecondBaseFormGroup>(
		new AnesthetistRecoveryScoreSecondBaseFormGroup(),
		{
			validators: customRangeValidator("value", 0, 300)
		}
	);
}
