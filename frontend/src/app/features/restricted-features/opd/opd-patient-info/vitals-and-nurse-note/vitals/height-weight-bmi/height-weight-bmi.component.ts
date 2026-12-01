import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PmdTypeEnum } from "@shared/enums/pmd-type.enum";
import { PmdUnitEnum } from "@shared/enums/pmd-unit.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { calculateBodyMassIndex, uuIdv4 } from "@shared/functions/utility.functions";
import { VitalHeightWeightFormDataModel, VitalHeightWeightFormModel } from "@shared/models/forms/visit-vitals.form";
import { IVitalComputedFormData } from "@shared/models/interfaces/http/IPatientVisitData";
import { VitalsBasePayload, VitalsPayload } from "@shared/models/payload/patient-data.payload";
import { VitalsView } from "@shared/models/view/vitals.view";

@Component({
	selector: "app-height-weight-bmi",
	templateUrl: "./height-weight-bmi.component.html",
	styleUrls: ["./height-weight-bmi.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class HeightWeightBmiComponent extends BaseComponent implements OnInit {
	@Input() vitalTypeConfig: { [typeEnum: string]: number } = {};
	@Input() vitalUnitConfig: { [unitEnum: string]: number } = {};

	@Input() heightData: IVitalComputedFormData | null;
	@Input() weightData: IVitalComputedFormData | null;
	@Input() bmiData: IVitalComputedFormData | null;
	@Input() bsaData: IVitalComputedFormData | null;

	currentDate = getCurrentDateTime();
	vitalGroupId: string;
	heightWeightForm: FormGroup<VitalHeightWeightFormModel>;

	constructor(private formBuilder: FormBuilder) {
		super();
	}

	ngOnInit() {
		this.heightWeightForm = this.formBuilder.group(new VitalHeightWeightFormModel());
		this.vitalGroupId = this.heightData?.groupId as string;
		if (this.heightData?.vitalData) {
			this.patchFormValues();
		} else {
			this.setDefaultFormValues();
		}
	}

	patchFormValues() {
		const formValue = VitalHeightWeightFormDataModel.mapFromViewModel({
			height: this.heightData?.vitalData as VitalsView,
			weight: this.weightData?.vitalData as VitalsView,
			bmi: this.bmiData?.vitalData as VitalsView,
			bsa: this.bsaData?.vitalData as VitalsView
		});
		this.heightWeightForm.patchValue(formValue);
	}

	setDefaultFormValues() {
		const vitalHeightType = this.getVitalTypeUnit(PmdTypeEnum.HEIGHT, PmdUnitEnum.HEIGHT);
		const vitalWeightType = this.getVitalTypeUnit(PmdTypeEnum.WEIGHT, PmdUnitEnum.WEIGHT);
		const vitalBMIType = this.getVitalTypeUnit(PmdTypeEnum.BMI, PmdUnitEnum.BMI);
		const vitalBSAType = this.getVitalTypeUnit(PmdTypeEnum.BSA);
		this.heightWeightForm.patchValue({
			height: {
				type: vitalHeightType.type,
				unit: vitalHeightType.unit
			},
			weight: {
				type: vitalWeightType.type,
				unit: vitalWeightType.unit
			},
			bmi: {
				type: vitalBMIType.type,
				unit: vitalBMIType.unit
			},
			bsa: {
				type: vitalBSAType.type,
				unit: vitalBSAType.unit
			}
		});
	}

	calculateBMI() {
		const heightValue = this.heightWeightForm.controls.height.value?.value as number;
		const weightValue = this.heightWeightForm.controls.weight.value?.value as number;
		if (heightValue && weightValue) {
			this.heightWeightForm.controls.bsa.controls.value.setValue(heightValue * weightValue);
			this.heightWeightForm.controls.bmi.controls.value.setValue(calculateBodyMassIndex(heightValue, weightValue));
		} else {
			this.heightWeightForm.controls.bsa.controls.value.setValue(null);
			this.heightWeightForm.controls.bmi.controls.value.setValue(null);
		}
	}

	getPayload(): VitalsPayload {
		return {
			groupId: this.vitalGroupId || uuIdv4(),
			vitals: [
				VitalsBasePayload.mapFromFormDataModel((this.heightWeightForm.value as VitalHeightWeightFormDataModel).height),
				VitalsBasePayload.mapFromFormDataModel((this.heightWeightForm.value as VitalHeightWeightFormDataModel).weight),
				VitalsBasePayload.mapFromFormDataModel((this.heightWeightForm.value as VitalHeightWeightFormDataModel).bmi),
				VitalsBasePayload.mapFromFormDataModel((this.heightWeightForm.value as VitalHeightWeightFormDataModel).bsa)
			]
		};
	}

	private getVitalTypeUnit(pmdType: string, pmdUnit?: string): { type: number; unit: number } {
		return {
			type: this.vitalTypeConfig[pmdType],
			unit: this.vitalUnitConfig[pmdUnit as string]
		};
	}
}
