import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { uuIdv4 } from "@shared/functions/utility.functions";
import { VitalBaseFormDataModel, VitalBaseFormGroup } from "@shared/models/forms/visit-vitals.form";
import { IVitalComputedFormData } from "@shared/models/interfaces/http/IPatientVisitData";
import { VitalsBasePayload, VitalsPayload } from "@shared/models/payload/patient-data.payload";

@Component({
	selector: "app-lmp",
	templateUrl: "./lmp.component.html",
	styleUrls: ["./lmp.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class LmpComponent extends BaseComponent implements OnInit {
	@Input() lmpVitalType: number;
	@Input() data: IVitalComputedFormData | null;
	@Output() addOnRemoved: EventEmitter<string> = new EventEmitter<string>();

	lmpForm: FormGroup<VitalBaseFormGroup>;

	constructor(private formBuilder: FormBuilder) {
		super();
	}

	ngOnInit() {
		this.initForm();
		if (this.data?.vitalData) {
			const formValue = VitalBaseFormDataModel.mapFromViewModel(this.data.vitalData);
			this.lmpForm.patchValue(formValue);
		} else {
			this.setDefaultFormValues();
		}
	}

	initForm() {
		this.lmpForm = this.formBuilder.group(new VitalBaseFormGroup());
	}

	setDefaultFormValues() {
		this.lmpForm.patchValue({
			type: this.lmpVitalType
		});
	}

	getPayload(): VitalsPayload {
		return {
			groupId: this.data?.groupId || uuIdv4(),
			vitals: [VitalsBasePayload.mapFromFormDataModel(this.lmpForm.value as VitalBaseFormDataModel)]
		};
	}
}
