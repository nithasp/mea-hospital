import { FormControl, FormGroup } from "@angular/forms";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { uuIdv4 } from "@shared/functions/utility.functions";
import { VitalsView } from "@shared/models/view/vitals.view";
import { customRangeValidator } from "@shared/validators/range-validator";

export interface IAnesthetistRecoveryRemarkBaseForm {
	id: FormControl<string | number | null> | string | null | number;
	unit: FormControl<number | null> | number | null;
	value: FormControl<string | number | null> | string | number | null;
	type: FormControl<number | null> | number | null;
}

export class AnesthetistRecoveryRemarkBaseFormGroup implements IAnesthetistRecoveryRemarkBaseForm {
	id = new FormControl<string | number | null>(null);
	unit = new FormControl<number | null>(null);
	value = new FormControl<string | number | null>(null);
	type = new FormControl<number | null>(null);
}

export class AnesthetistRecoveryRemarkBaseFormDataModel implements IAnesthetistRecoveryRemarkBaseForm {
	id: string | null | number;
	unit: number | null;
	value: string | number | null;
	type: number | null;

	static mapFromViewModel(vital: VitalsView) {
		const formDataModel = new AnesthetistRecoveryRemarkBaseFormDataModel();

		formDataModel.id = vital.id;
		formDataModel.unit = vital.vitalUnit?.idInt;
		formDataModel.value = vital.vitalValue;
		formDataModel.type = vital.vitalType?.idInt;

		return formDataModel;
	}
}

// ----------- Vitals Basic Form

export interface IAnesthetistRecoveryRemarkBasicForm {
	groupId: FormControl<string | null> | string | null;
	idUlid: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	isNoteAdded: FormControl<boolean> | boolean;
	dateTime: FormControl<string | null> | string | null;
	vitals: FormGroup<AnesthetistRecoveryRemarkFormModel>;
}

export class AnesthetistRecoveryRemarkBasicFormModel implements IAnesthetistRecoveryRemarkBasicForm {
	groupId = new FormControl<string | null>(uuIdv4());
	idUlid = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	isNoteAdded = new FormControl<boolean>(false, { nonNullable: true });
	dateTime = new FormControl<string | null>(getCurrentDateTime());
	vitals = new FormGroup(new AnesthetistRecoveryRemarkFormModel());
}

export class AnesthetistRecoveryRemarkBasicFormDataModel implements IAnesthetistRecoveryRemarkBasicForm {
	groupId: string | null;
	idUlid: string | null;
	note: string | null;
	isNoteAdded: boolean;
	dateTime: string | null;
	vitals: any;
}

export interface IAnesthetistRecoveryRemarkForm {
	time: FormGroup<AnesthetistRecoveryRemarkBaseFormGroup>;
	remark: FormGroup<AnesthetistRecoveryRemarkBaseFormGroup>;
}

export class AnesthetistRecoveryRemarkFormModel implements IAnesthetistRecoveryRemarkForm {
	time: FormGroup<AnesthetistRecoveryRemarkBaseFormGroup> = new FormGroup<AnesthetistRecoveryRemarkBaseFormGroup>(
		new AnesthetistRecoveryRemarkBaseFormGroup()
	);
	remark = new FormGroup<AnesthetistRecoveryRemarkBaseFormGroup>(new AnesthetistRecoveryRemarkBaseFormGroup(), {
		validators: customRangeValidator("value", 0, 300)
	});
}
