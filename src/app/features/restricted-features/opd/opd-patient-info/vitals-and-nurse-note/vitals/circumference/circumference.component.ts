import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PmdTypeEnum } from "@shared/enums/pmd-type.enum";
import { uuIdv4 } from "@shared/functions/utility.functions";
import {
	VitalBaseFormDataModel,
	VitalCircumferenceFormDataModel,
	VitalCircumferenceFormModel
} from "@shared/models/forms/visit-vitals.form";
import { IVitalComputedFormData } from "@shared/models/interfaces/http/IPatientVisitData";
import { VitalsBasePayload } from "@shared/models/payload/patient-data.payload";
import { VitalsView } from "@shared/models/view/vitals.view";

@Component({
	selector: "app-circumference",
	templateUrl: "./circumference.component.html",
	styleUrls: ["./circumference.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class CircumferenceComponent extends BaseComponent implements OnInit {
	@Input() circumferenceVitalUnit: number;
	@Input() vitalTypeConfig: { [typeEnum: string]: number } = {};

	@Input() headCircumferenceData: IVitalComputedFormData | null;
	@Input() chestCircumferenceData: IVitalComputedFormData | null;
	@Input() waistCircumferenceData: IVitalComputedFormData | null;
	@Output() addOnRemoved: EventEmitter<string> = new EventEmitter<string>();

	circumferenceForm: FormGroup<VitalCircumferenceFormModel>;
	vitalGroupId: string;

	constructor(private formBuilder: FormBuilder) {
		super();
	}

	ngOnInit() {
		this.circumferenceForm = this.formBuilder.group(new VitalCircumferenceFormModel());
		this.vitalGroupId = (this.headCircumferenceData?.groupId ||
			this.chestCircumferenceData?.groupId ||
			this.waistCircumferenceData?.groupId) as string;
		if (this.headCircumferenceData?.vitalData) {
			this.patchFormValues();
		} else {
			this.setDefaultFormValues();
		}
	}

	patchFormValues() {
		const formValue = VitalCircumferenceFormDataModel.mapFromViewModel({
			head: this.headCircumferenceData?.vitalData as VitalsView,
			chest: this.chestCircumferenceData?.vitalData as VitalsView,
			waist: this.waistCircumferenceData?.vitalData as VitalsView
		});
		this.circumferenceForm.patchValue(formValue);
	}

	setDefaultFormValues() {
		const headCircumferenceType: number = this.getVitalType(PmdTypeEnum.HEAD_CIRCUMFERENCE);
		const chestCircumferenceType: number = this.getVitalType(PmdTypeEnum.CHEST_CIRCUMFERENCE);
		const waistCircumferenceType: number = this.getVitalType(PmdTypeEnum.WAIST_CIRCUMFERENCE);
		this.circumferenceForm.patchValue({
			chest: {
				type: chestCircumferenceType,
				unit: this.circumferenceVitalUnit
			},
			head: {
				type: headCircumferenceType,
				unit: this.circumferenceVitalUnit
			},
			waist: {
				type: waistCircumferenceType,
				unit: this.circumferenceVitalUnit
			}
		});
	}

	getPayload(): { groupId: string; vitals: VitalBaseFormDataModel[] } {
		return {
			groupId: this.vitalGroupId || uuIdv4(),
			vitals: [
				VitalsBasePayload.mapFromFormDataModel((this.circumferenceForm.value as VitalCircumferenceFormDataModel).head),
				VitalsBasePayload.mapFromFormDataModel((this.circumferenceForm.value as VitalCircumferenceFormDataModel).chest),
				VitalsBasePayload.mapFromFormDataModel((this.circumferenceForm.value as VitalCircumferenceFormDataModel).waist)
			]
		};
	}

	private getVitalType(pmdType: string): number {
		return this.vitalTypeConfig[pmdType];
	}
}
