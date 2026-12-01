import { FormArray, FormGroup, FormControl } from "@angular/forms";

export interface IVitalSignInputTableForm {
	vitals: FormArray<FormGroup<AnesthetistOperationVitalSignForm>> | null;
}

export interface IVitalSignInputTableFormValue {
	vitals: IAnesthetistOperationVitalSign[];
}

export class VitalSignInputTableForm implements IVitalSignInputTableForm {
	vitals = new FormArray<FormGroup<AnesthetistOperationVitalSignForm>>([
		new FormGroup(new AnesthetistOperationVitalSignForm())
	]);
}

interface IAnesthetistOperationVitalSign {
	vitalSignId: FormControl<number | null>;
	dateTime: FormControl<string | null>;
	systolic: FormControl<number | null>;
	pulseRate: FormControl<number | null>;
	temperature: FormControl<number | null>;
	respiratoryRate: FormControl<number | null>;
	o2Sat: FormControl<number | null>;
	spo2: FormControl<number | null>;
	note: FormControl<string | null>;
	[key: string]: FormControl<number | null> | any;
}

export interface IAnesthetistOperationVitalSignValue {
	vitalSignId: number | null;
	dateTime: string | null;
	systolic: number | null;
	pulseRate: number | null;
	temperature: number | null;
	respiratoryRate: number | null;
	o2Sat: number | null;
	spo2: number | null;
	note: string | null;
	[key: string]: number | null | any;
}

export class AnesthetistOperationVitalSignForm implements IAnesthetistOperationVitalSign {
	vitalSignId = new FormControl<number | null>(null);
	dateTime = new FormControl<string | null>(null);
	systolic = new FormControl<number | null>(null);
	pulseRate = new FormControl<number | null>(null);
	temperature = new FormControl<number | null>(null);
	respiratoryRate = new FormControl<number | null>(null);
	o2Sat = new FormControl<number | null>(null);
	spo2 = new FormControl<number | null>(null);
	note = new FormControl<string | null>(null);

	static addNewVitalSign(value: IAnesthetistOperationVitalSignValue) {
		const newFormGroup = new FormGroup<IAnesthetistOperationVitalSign>({
			vitalSignId: new FormControl<number | null>(null),
			dateTime: new FormControl<string | null>(null),
			systolic: new FormControl<number | null>(null),
			pulseRate: new FormControl<number | null>(null),
			temperature: new FormControl<number | null>(null),
			respiratoryRate: new FormControl<number | null>(null),
			o2Sat: new FormControl<number | null>(null),
			spo2: new FormControl<number | null>(null),
			note: new FormControl<string | null>(null)
		});

		const formGroupForReplace = new FormGroup<any>({});

		for (const [key] of Object.entries(value)) {
			formGroupForReplace.addControl(key, new FormControl<number | null>(null));
		}

		return { ...formGroupForReplace.controls, ...newFormGroup.controls };
	}
}
