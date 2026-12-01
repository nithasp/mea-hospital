import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormControl, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { OpdCheckupForm } from "@shared/models/forms/opd-checkup.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import {
	EyeBasicForm,
	EyePressureForm,
	EyeVisionForm,
	OpdCheckupEyeForm
} from "@shared/models/forms/opd-checkup-eye.form";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { OpdCheckupEyeColorBlindnessEnum, OpdCheckupEyeLightPerceptionEnum } from "@shared/enums/opd-checkup.enum";

@Component({
	selector: "app-eye-table-form",
	templateUrl: "./eye-table-form.component.html",
	styleUrl: "./eye-table-form.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class EyeTableFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() titleKey: string;
	@Input() checkUpForm: FormGroup<OpdCheckupForm>;
	@Input() scoreOptions: Array<AutoCompleteOption<any>> = [];
	@Input() summaryOptions: Array<AutoCompleteOption<any>> = [];
	@Input() colorBlindOptions: Array<AutoCompleteOption<any>> = [];
	@Input() lightPerceptionOptions: Array<AutoCompleteOption<any>> = [];

	public columns: any[] = [];
	public summaryRadioData: IRadio[] = [];
	public titleKeyEnum = {
		DISTANCE_VISITON: "distance_vision",
		NEAR_VISION: "near_vision",
		INTERMEDIATE_VISION: "intermediate_vision",
		EYE_PRESSURE: "eye_pressure",
		COLOR_BLINDNESS: "color_blindness",
		LIGHT_PERCEPTION: "light_perception"
	};
	public colorBlindnessEnum = OpdCheckupEyeColorBlindnessEnum;
	public lightPerceptionEnum = OpdCheckupEyeLightPerceptionEnum;

	constructor(private translocoService: TranslocoService) {
		super();
	}

	ngOnInit(): void {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.summaryOptions.forEach(_x => {
				this.summaryRadioData.push({
					value: _x.id,
					label: _x.value.toString(),
          thaiLabel: _x.thaiValue?.toString() ?? ""
				});
			});
		}, TABLE_LOAD_DELAY);
	}

	public get eyeFormGroup(): FormGroup<OpdCheckupEyeForm> {
		return this.checkUpForm.controls.eye_examination as FormGroup;
	}

	public get rowsData(): FormArray<FormGroup<EyeVisionForm | EyePressureForm | EyeBasicForm | any>> {
		switch (this.titleKey) {
			case this.titleKeyEnum.DISTANCE_VISITON:
				return this.eyeFormGroup.controls.distance_vision as FormArray;
			case this.titleKeyEnum.NEAR_VISION:
				return this.eyeFormGroup.controls.near_vision as FormArray;
			case this.titleKeyEnum.INTERMEDIATE_VISION:
				return this.eyeFormGroup.controls.intermediate_vision as FormArray;
			case this.titleKeyEnum.EYE_PRESSURE:
				return this.eyeFormGroup.controls.eye_pressure as FormArray;
			case this.titleKeyEnum.COLOR_BLINDNESS:
				return this.eyeFormGroup.controls.color_blindness as FormArray;
			case this.titleKeyEnum.LIGHT_PERCEPTION:
				return this.eyeFormGroup.controls.light_perception as FormArray;
			default:
				return this.eyeFormGroup.controls.distance_vision as FormArray;
		}
	}

	public get formValues() {
		return this.rowsData.getRawValue();
	}

	public get summaryControl(): FormControl {
		switch (this.titleKey) {
			case this.titleKeyEnum.DISTANCE_VISITON:
				return this.eyeFormGroup.controls.distance_vision_summary;
			case this.titleKeyEnum.NEAR_VISION:
				return this.eyeFormGroup.controls.near_vision_summary;
			case this.titleKeyEnum.INTERMEDIATE_VISION:
				return this.eyeFormGroup.controls.intermediate_vision_summary;
			case this.titleKeyEnum.EYE_PRESSURE:
				return this.eyeFormGroup.controls.eye_pressure_summary;
			default:
				return this.eyeFormGroup.controls.distance_vision_summary;
		}
	}

	public get colorBlindnessNormalID(): number {
		return this.colorBlindOptions.find(_x => _x.value === this.colorBlindnessEnum.NORMAL)?.id;
	}

	public get colorBlindnessAbNormalID(): number {
		return this.colorBlindOptions.find(_x => _x.value === this.colorBlindnessEnum.ABNORMAL)?.id;
	}

	public get lightPerceptionNormalID(): number {
		return this.lightPerceptionOptions.find(_x => _x.value === this.lightPerceptionEnum.NORMAL)?.id;
	}

	public get lightPerceptionAbNormalID(): number {
		return this.lightPerceptionOptions.find(_x => _x.value === this.lightPerceptionEnum.ABNORMAL)?.id;
	}

	public get currentNormalTemplateId(): number {
		return this.titleKey === this.titleKeyEnum.COLOR_BLINDNESS
			? this.colorBlindnessNormalID
			: this.lightPerceptionNormalID;
	}

	public get currentAbNormalTemplateId(): number {
		return this.titleKey === this.titleKeyEnum.COLOR_BLINDNESS
			? this.colorBlindnessAbNormalID
			: this.lightPerceptionAbNormalID;
	}

	public onEyeBasicFormValueChange(value: number, index: number) {
		const fGroup: FormGroup<EyeBasicForm> = this.rowsData.controls.at(index) as FormGroup<EyeBasicForm>;

		fGroup.controls.result.setValue(value);
	}

	public getEyeBasicFormValueByIndex(index: number): number | null {
		const fGroup: FormGroup<EyeBasicForm> = this.rowsData.controls.at(index) as FormGroup<EyeBasicForm>;
		return fGroup.controls.result.value;
	}

	private setTableConfig() {
		if (this.titleKey === this.titleKeyEnum.EYE_PRESSURE) {
			this.columns = this.eyePressureColumns;
		} else if ([this.titleKeyEnum.COLOR_BLINDNESS, this.titleKeyEnum.LIGHT_PERCEPTION].includes(this.titleKey)) {
			this.columns = this.eyeBasicColumns;
		} else {
			this.columns = this.eyeVisionColumns;
		}
	}

	private get eyeBasicColumns() {
		return [
			{
				columnLabel: this.translocoService.selectTranslate("eye", {}, "opd"),
				valueFieldPath: ["eye"],
				fieldId: "eye",
				width: "70%",
				minWidth: "70%",
				maxWidth: "70%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("normal", {}, "opd"),
				valueFieldPath: ["normal"],
				fieldId: "normal"
			},
			{
				columnLabel: this.translocoService.selectTranslate("abnormal", {}, "opd"),
				valueFieldPath: ["abnormal"],
				fieldId: "abnormal"
			}
		];
	}

	private get eyePressureColumns() {
		return [
			{
				columnLabel: this.translocoService.selectTranslate("eye", {}, "opd"),
				valueFieldPath: ["eye"],
				fieldId: "eye",
				width: "6rem",
				minWidth: "6rem",
				maxWidth: "6rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("pressure", {}, "opd"),
				valueFieldPath: ["pressure"],
				fieldId: "pressure",
				width: "10rem",
				minWidth: "10rem",
				maxWidth: "10rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: ["note"],
				fieldId: "note",
				width: "3rem",
				minWidth: "3rem",
				maxWidth: "3rem"
			}
		];
	}

	private get eyeVisionColumns() {
		return [
			{
				columnLabel: this.translocoService.selectTranslate("eye", {}, "opd"),
				valueFieldPath: ["eye"],
				fieldId: "eye"
			},
			{
				columnLabel: this.translocoService.selectTranslate("va", {}, "opd"),
				valueFieldPath: ["va"],
				fieldId: "va",
				width: "10rem",
				minWidth: "10rem",
				maxWidth: "10rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: ["va_note"],
				fieldId: "va_note",
				width: "3rem",
				minWidth: "3rem",
				maxWidth: "3rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ph", {}, "opd"),
				valueFieldPath: ["ph"],
				fieldId: "ph",
				width: "10rem",
				minWidth: "10rem",
				maxWidth: "10rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: ["ph_note"],
				fieldId: "ph_note",
				width: "3rem",
				minWidth: "3rem",
				maxWidth: "3rem"
			}
		];
	}
}
