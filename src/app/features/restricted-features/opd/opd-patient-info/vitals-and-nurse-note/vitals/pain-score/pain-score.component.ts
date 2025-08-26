import { Options } from "@angular-slider/ngx-slider";

import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { uuIdv4 } from "@shared/functions/utility.functions";
import { VitalBaseFormDataModel, VitalBaseFormGroup } from "@shared/models/forms/visit-vitals.form";
import { IVitalComputedFormData } from "@shared/models/interfaces/http/IPatientVisitData";
import { VitalsBasePayload, VitalsPayload } from "@shared/models/payload/patient-data.payload";

@Component({
	selector: "app-pain-score",
	templateUrl: "./pain-score.component.html",
	styleUrls: ["./pain-score.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PainScoreComponent extends BaseComponent implements OnInit {
	@Input() painScoreVitalType: number;
	@Input() data: IVitalComputedFormData | null;
	@Output() addOnRemoved: EventEmitter<string> = new EventEmitter<string>();

	painScoreForm: FormGroup<VitalBaseFormGroup>;
	sliderOptionConfig: Options = {
		step: 1,
		floor: 0,
		ceil: 10,
		showSelectionBar: true,
		showTicks: false,
		showTicksValues: false,
		autoHideLimitLabels: true,
		hideLimitLabels: true,
		hidePointerLabels: true
	};

	constructor(private formBuilder: FormBuilder) {
		super();
	}

	ngOnInit() {
		this.initForm();
		if (this.data?.vitalData) {
			const formValue = VitalBaseFormDataModel.mapFromViewModel(this.data.vitalData);
			this.painScoreForm.patchValue(formValue);
		} else {
			this.setDefaultFormValues();
		}
	}

	setDefaultFormValues() {
		this.painScoreForm.patchValue({ type: this.painScoreVitalType });
	}

	initForm() {
		this.painScoreForm = this.formBuilder.group(new VitalBaseFormGroup());
	}

	getPayload(): VitalsPayload {
		return {
			groupId: this.data?.groupId || uuIdv4(),
			vitals: [VitalsBasePayload.mapFromFormDataModel(this.painScoreForm.value as VitalBaseFormDataModel)]
		};
	}
}
