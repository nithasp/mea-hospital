import _ from "lodash";

import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PmdTypeEnum } from "@shared/enums/pmd-type.enum";
import { PmdUnitEnum } from "@shared/enums/pmd-unit.enum";
import { calculateMAP } from "@shared/functions/utility.functions";
import {
	VitalBaseFormDataModel,
	VitalBasicFormDataModel,
	VitalBasicFormModel
} from "@shared/models/forms/visit-vitals.form";
import { VitalsBasePayload, VitalsPayload } from "@shared/models/payload/patient-data.payload";
import { VitalsBaseView, VitalsView } from "@shared/models/view/vitals.view";

@Component({
	selector: "app-blood-pressure",
	templateUrl: "./blood-pressure.component.html",
	styleUrls: ["./blood-pressure.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class BloodPressureComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() vitalTypeConfig: { [typeEnum: string]: number } = {};
	@Input() vitalUnitConfig: { [unitEnum: string]: number } = {};
	@Input() vitalApiData: VitalsBaseView[] = [];

	@Output() vitalComparisonData: EventEmitter<VitalBasicFormDataModel[]> = new EventEmitter<
		VitalBasicFormDataModel[]
	>();
	@Output() vitalGroupRemoved: EventEmitter<string> = new EventEmitter<string>();

	vitalBasicFormArray: FormArray<FormGroup<VitalBasicFormModel>>;

	constructor(private formBuilder: FormBuilder) {
		super();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["vitalApiData"] && !changes["vitalApiData"].firstChange && changes["vitalApiData"].currentValue) {
			this.vitalBasicFormArray.clear();
			this.patchFormValues();
		}
	}

	basicVitalsTypeEnums() {
		return [
			PmdTypeEnum.BLOOD_PRESSURE_SYSTOLIC,
			PmdTypeEnum.BLOOD_PRESSURE_DIASTOLIC,
			PmdTypeEnum.MAP,
			PmdTypeEnum.BODY_TEMPERATURE,
			PmdTypeEnum.PULSE_RATE,
			PmdTypeEnum.RESPIRATORY_RATE,
			PmdTypeEnum.O2_SAT
		];
	}

	ngOnInit() {
		this.vitalBasicFormArray = this.formBuilder.array<FormGroup<VitalBasicFormModel>>([]);
		if (this.vitalApiData?.length) {
			this.patchFormValues();
		} else {
			this.addDefaultBasicForm();
		}
	}

	patchFormValues() {
		this.vitalApiData.forEach(vitalData => {
			const isExists = vitalData.vitals.find(vital =>
				this.basicVitalsTypeEnums().includes(vital.vitalType.label as PmdTypeEnum)
			);
			if (!!isExists) {
				const defaultForm = this.formBuilder.group(new VitalBasicFormModel());
				const vitalsDataConfig = _.keyBy(vitalData.vitals, "vitalType.label");
				defaultForm.patchValue({
					groupId: vitalData.id,
					idUlid: vitalData.idUlid,
					note: vitalData.note,
					isNoteAdded: !!vitalData.note,
					dateTime: vitalData.recordedDateTime,
					vitals: this.getVitalFormDefaultValues(vitalsDataConfig)
				});
				this.vitalBasicFormArray.controls.push(defaultForm);
			}
		});
		this.resetVitalComparisonData();
		// this.addDefaultBasicForm();
	}

	addDefaultBasicForm() {
		const defaultForm = this.formBuilder.group(new VitalBasicFormModel());
		defaultForm.patchValue({
			vitals: this.getVitalFormDefaultValues()
		});
		this.vitalBasicFormArray.controls.push(defaultForm);
		this.vitalBasicFormArray.updateValueAndValidity();
	}

	onControlRemoved(control: FormGroup<VitalBasicFormModel>, index: number) {
		if (control.value.idUlid) {
			this.vitalGroupRemoved.emit(control.value.idUlid);
		}
		this.vitalBasicFormArray.removeAt(index);
		// this.resetVitalComparisonData();
	}

	onAddItem() {
		this.vitalBasicFormArray.markAllAsTouched();
		this.vitalBasicFormArray.updateValueAndValidity();
		if (!this.vitalBasicFormArray.invalid) {
			// this.resetVitalComparisonData();
			this.addDefaultBasicForm();
		}
	}

	resetVitalComparisonData() {
		const comparisonData: VitalBasicFormDataModel[] = [];
		this.vitalBasicFormArray.controls.forEach(control => {
			comparisonData.push(control.value as VitalBasicFormDataModel);
		});
		this.vitalComparisonData.emit(comparisonData);
	}

	calculateMAP(control: FormGroup<VitalBasicFormModel>) {
		const systolic = control.value.vitals?.systolic?.value ? Number(control.value.vitals?.systolic?.value) : null;
		const diastolic = control.value.vitals?.diastolic?.value ? Number(control.value.vitals?.diastolic?.value) : null;
		control.controls.vitals.controls.map.controls.value.setValue(
			!!systolic && !!diastolic ? calculateMAP(systolic, diastolic) : null
		);
	}

	getPayload(): VitalsPayload[] {
		this.vitalBasicFormArray.updateValueAndValidity();
		const vitalsPayload: VitalsPayload[] = [];
		const formValue = this.vitalBasicFormArray.value as VitalBasicFormDataModel[];
		if (formValue?.length) {
			formValue.forEach(item => {
				vitalsPayload.push({
					groupId: item.groupId as string,
					note: item.note as string,
					vitals: Object.values(item.vitals).map((vitalItem: VitalBaseFormDataModel) =>
						VitalsBasePayload.mapFromFormDataModel(vitalItem)
					)
				});
			});
		}
		return vitalsPayload;
	}

	private getVitalFormDefaultValues(vitalsDataConfig?: { [pmdType: string]: VitalsView }) {
		return {
			o2Sat: this.getO2SatDefaultValues(vitalsDataConfig),
			map: this.getMapDefaultValues(vitalsDataConfig),
			respiratoryRate: this.getRespiratoryRateDefaultValues(vitalsDataConfig),
			pulseRate: this.getPulseRateDefaultValues(vitalsDataConfig),
			temperature: this.getBodyTemperatureDefaultValues(vitalsDataConfig),
			systolic: this.getSystolicDefaultValues(vitalsDataConfig),
			diastolic: this.getDiastolicDefaultValues(vitalsDataConfig)
		};
	}

	private getO2SatDefaultValues(vitalsDataConfig: { [pmdType: string]: VitalsView } | undefined) {
		return vitalsDataConfig
			? VitalBaseFormDataModel.mapFromViewModel(vitalsDataConfig[PmdTypeEnum.BLOOD_PRESSURE_DIASTOLIC])
			: {
					type: this.vitalTypeConfig[PmdTypeEnum.O2_SAT],
					unit: this.vitalUnitConfig[PmdUnitEnum.O2_SAT]
			  };
	}

	private getMapDefaultValues(vitalsDataConfig: { [p: string]: VitalsView } | undefined) {
		return vitalsDataConfig
			? VitalBaseFormDataModel.mapFromViewModel(vitalsDataConfig[PmdTypeEnum.MAP])
			: {
					type: this.vitalTypeConfig[PmdTypeEnum.MAP],
					unit: this.vitalUnitConfig[PmdUnitEnum.BP]
			  };
	}

	private getRespiratoryRateDefaultValues(vitalsDataConfig: { [p: string]: VitalsView } | undefined) {
		return vitalsDataConfig
			? VitalBaseFormDataModel.mapFromViewModel(vitalsDataConfig[PmdTypeEnum.RESPIRATORY_RATE])
			: {
					type: this.vitalTypeConfig[PmdTypeEnum.RESPIRATORY_RATE],
					unit: this.vitalUnitConfig[PmdUnitEnum.RESPIRATORY_RATE]
			  };
	}

	private getPulseRateDefaultValues(vitalsDataConfig: { [p: string]: VitalsView } | undefined) {
		return vitalsDataConfig
			? VitalBaseFormDataModel.mapFromViewModel(vitalsDataConfig[PmdTypeEnum.PULSE_RATE])
			: {
					type: this.vitalTypeConfig[PmdTypeEnum.PULSE_RATE],
					unit: this.vitalUnitConfig[PmdUnitEnum.PULSE_RATE]
			  };
	}

	private getBodyTemperatureDefaultValues(vitalsDataConfig: { [p: string]: VitalsView } | undefined) {
		return vitalsDataConfig
			? VitalBaseFormDataModel.mapFromViewModel(vitalsDataConfig[PmdTypeEnum.BODY_TEMPERATURE])
			: {
					type: this.vitalTypeConfig[PmdTypeEnum.BODY_TEMPERATURE],
					unit: this.vitalUnitConfig[PmdUnitEnum.TEMPERATURE]
			  };
	}

	private getSystolicDefaultValues(vitalsDataConfig: { [p: string]: VitalsView } | undefined) {
		return vitalsDataConfig
			? VitalBaseFormDataModel.mapFromViewModel(vitalsDataConfig[PmdTypeEnum.BLOOD_PRESSURE_SYSTOLIC])
			: {
					type: this.vitalTypeConfig[PmdTypeEnum.BLOOD_PRESSURE_SYSTOLIC],
					unit: this.vitalUnitConfig[PmdUnitEnum.BP]
			  };
	}

	private getDiastolicDefaultValues(vitalsDataConfig: { [p: string]: VitalsView } | undefined) {
		return vitalsDataConfig
			? VitalBaseFormDataModel.mapFromViewModel(vitalsDataConfig[PmdTypeEnum.BLOOD_PRESSURE_DIASTOLIC])
			: {
					type: this.vitalTypeConfig[PmdTypeEnum.BLOOD_PRESSURE_DIASTOLIC],
					unit: this.vitalUnitConfig[PmdUnitEnum.BP]
			  };
	}
}
