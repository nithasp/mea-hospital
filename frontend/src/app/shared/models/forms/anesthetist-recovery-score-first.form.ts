import { FormControl, FormGroup } from "@angular/forms";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { uuIdv4 } from "@shared/functions/utility.functions";
import { VitalsView } from "@shared/models/view/vitals.view";
import { customRangeValidator } from "@shared/validators/range-validator";

export interface IAnesthetistRecoveryScoreFirstBaseForm {
	id: FormControl<string | number | null> | string | null | number;
	unit: FormControl<number | null> | number | null;
	value: FormControl<string | number | null> | string | number | null;
	type: FormControl<number | null> | number | null;
}

export class AnesthetistRecoveryScoreFirstBaseFormGroup implements IAnesthetistRecoveryScoreFirstBaseForm {
	id = new FormControl<string | number | null>(null);
	unit = new FormControl<number | null>(null);
	value = new FormControl<string | number | null>(null);
	type = new FormControl<number | null>(null);
}

export class AnesthetistRecoveryScoreFirstBaseFormDataModel implements IAnesthetistRecoveryScoreFirstBaseForm {
	id: string | null | number;
	unit: number | null;
	value: string | number | null;
	type: number | null;

	static mapFromViewModel(vital: VitalsView) {
		const formDataModel = new AnesthetistRecoveryScoreFirstBaseFormDataModel();

		formDataModel.id = vital.id;
		formDataModel.unit = vital.vitalUnit?.idInt;
		formDataModel.value = vital.vitalValue;
		formDataModel.type = vital.vitalType?.idInt;

		return formDataModel;
	}
}

// ----------- Vitals Basic Form

export interface IAnesthetistRecoveryScoreFirstBasicForm {
	groupId: FormControl<string | null> | string | null;
	idUlid: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	isNoteAdded: FormControl<boolean> | boolean;
	dateTime: FormControl<string | null> | string | null;
	vitals: FormGroup<AnesthetistRecoveryScoreFirstFormModel>;
}

export class AnesthetistRecoveryScoreFirstBasicFormModel implements IAnesthetistRecoveryScoreFirstBasicForm {
	groupId = new FormControl<string | null>(uuIdv4());
	idUlid = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	isNoteAdded = new FormControl<boolean>(false, { nonNullable: true });
	dateTime = new FormControl<string | null>(getCurrentDateTime());
	vitals = new FormGroup(new AnesthetistRecoveryScoreFirstFormModel());
}

export class AnesthetistRecoveryScoreFirstBasicFormDataModel implements IAnesthetistRecoveryScoreFirstBasicForm {
	groupId: string | null;
	idUlid: string | null;
	note: string | null;
	isNoteAdded: boolean;
	dateTime: string | null;
	vitals: any;
}

export interface IAnesthetistRecoveryScoreFirstForm {
	time: FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>;
	activity: FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>;
	respiration: FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>;
	circulation: FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>;
	consciousness: FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>;
	spO2: FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>;
	total: FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>;
}

export class AnesthetistRecoveryScoreFirstFormModel implements IAnesthetistRecoveryScoreFirstForm {
	time: FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup> =
		new FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>(new AnesthetistRecoveryScoreFirstBaseFormGroup());
	activity = new FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>(
		new AnesthetistRecoveryScoreFirstBaseFormGroup(),
		{
			validators: customRangeValidator("value", 0, 200)
		}
	);
	respiration = new FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>(
		new AnesthetistRecoveryScoreFirstBaseFormGroup(),
		{
			validators: customRangeValidator("value", 0, 200)
		}
	);
	circulation = new FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>(
		new AnesthetistRecoveryScoreFirstBaseFormGroup()
	);
	consciousness = new FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>(
		new AnesthetistRecoveryScoreFirstBaseFormGroup(),
		{
			validators: customRangeValidator("value", 0, 200)
		}
	);
	spO2 = new FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>(new AnesthetistRecoveryScoreFirstBaseFormGroup(), {
		validators: customRangeValidator("value", 0, 200)
	});
	total = new FormGroup<AnesthetistRecoveryScoreFirstBaseFormGroup>(new AnesthetistRecoveryScoreFirstBaseFormGroup(), {
		validators: customRangeValidator("value", 0, 300)
	});
}
