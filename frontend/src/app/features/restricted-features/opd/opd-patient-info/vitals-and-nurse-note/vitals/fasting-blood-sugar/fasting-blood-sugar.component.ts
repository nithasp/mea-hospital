import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { uuIdv4 } from "@shared/functions/utility.functions";
import { VitalBaseFormDataModel, VitalBaseFormGroup } from "@shared/models/forms/visit-vitals.form";
import { IVitalComputedFormData } from "@shared/models/interfaces/http/IPatientVisitData";
import { VitalsBasePayload, VitalsPayload } from "@shared/models/payload/patient-data.payload";

@Component({
	selector: "app-fasting-blood-sugar",
	templateUrl: "./fasting-blood-sugar.component.html",
	styleUrls: ["./fasting-blood-sugar.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class FastingBloodSugarComponent implements OnInit {
	@Input() fastingBloodSugarVitalType: number;
	@Input() fastingBloodSugarVitalUnit: number;
	@Input() data: IVitalComputedFormData | null;
	@Output() addOnRemoved: EventEmitter<string> = new EventEmitter<string>();

	fastingBloodSugarForm: FormGroup<VitalBaseFormGroup>;

	constructor(private formBuilder: FormBuilder) {}

	ngOnInit() {
		this.initForm();
		if (this.data?.vitalData) {
			const formValue = VitalBaseFormDataModel.mapFromViewModel(this.data.vitalData);
			this.fastingBloodSugarForm.patchValue(formValue);
		} else {
			this.setDefaultFormValues();
		}
	}

	setDefaultFormValues() {
		this.fastingBloodSugarForm.patchValue({
			unit: this.fastingBloodSugarVitalUnit,
			type: this.fastingBloodSugarVitalType
		});
	}

	initForm() {
		this.fastingBloodSugarForm = this.formBuilder.group(new VitalBaseFormGroup());
	}

	getPayload(): VitalsPayload {
		return {
			groupId: this.data?.groupId || uuIdv4(),
			vitals: [VitalsBasePayload.mapFromFormDataModel(this.fastingBloodSugarForm.value as VitalBaseFormDataModel)]
		};
	}
}
