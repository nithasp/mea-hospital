import { Component, Input } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OpdCheckupEyeFormEnum } from "@shared/enums/opd-checkup.enum";
import {
	EyeBasicForm,
	EyeBasicFormModel,
	EyePressureForm,
	EyePressureFormModel,
	EyeVisionForm,
	EyeVisionFormModel,
	OpdCheckupEyeForm,
	OpdCheckupEyeFormModel
} from "@shared/models/forms/opd-checkup-eye.form";
import { OpdCheckupForm } from "@shared/models/forms/opd-checkup.form";
import { OpdCheckupEyeViewModel, OpdCheckupViewModel } from "@shared/models/view/opd-checkup.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { forkJoin } from "rxjs";

@Component({
	selector: "app-opd-checkup-eye",
	templateUrl: "./opd-checkup-eye.component.html",
	styleUrl: "./opd-checkup-eye.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class OpdCheckupEyeComponent extends BaseComponent {
	@Input() checkUpDetail: OpdCheckupViewModel;
	@Input() checkUpForm: FormGroup<OpdCheckupForm>;

	public isEnumLoading = false;
	public titleKeyEnum = {
		DISTANCE_VISITON: "distance_vision",
		NEAR_VISION: "near_vision",
		INTERMEDIATE_VISION: "intermediate_vision",
		EYE_PRESSURE: "eye_pressure",
		COLOR_BLINDNESS: "color_blindness",
		LIGHT_PERCEPTION: "light_perception"
	};
	public scoreOptions: Array<AutoCompleteOption<any>> = [];
	public summaryOptions: Array<AutoCompleteOption<any>> = [];
	public colorBlindOptions: Array<AutoCompleteOption<any>> = [];
	public lightPerceptionOptions: Array<AutoCompleteOption<any>> = [];

	constructor(public fb: FormBuilder, private sharedWrapperService: SharedWrapperService) {
		super();
	}

	ngOnInit(): void {
		this.getEnumData();
		this.initEyeFormValues();
	}

	public getEnumData() {
		this.isEnumLoading = true;

		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_SCORE }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_SUMMARY }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_COLOR_BLINDNESS }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_LIGHT_PERCEPTION })
		]).subscribe({
			next: ([scoreOptions, summaryOptions, colorBlindOptions, lightPerceptionOptions]) => {
				this.scoreOptions = scoreOptions;
				this.summaryOptions = summaryOptions;

				this.colorBlindOptions = colorBlindOptions;
				this.lightPerceptionOptions = lightPerceptionOptions;
			},
			complete: () => (this.isEnumLoading = false)
		});
	}

	public get eyeExamineValue(): OpdCheckupEyeViewModel {
		return this.checkUpDetail.eye_examination ?? {};
	}

	public get eyeFormGroup(): FormGroup<OpdCheckupEyeForm> {
		return this.checkUpForm.controls.eye_examination as FormGroup;
	}

	public get distanceVisitonFormArray(): FormArray<FormGroup<EyeVisionForm>> {
		return this.eyeFormGroup.controls.distance_vision as FormArray;
	}

	public get nearVisitonFormArray(): FormArray<FormGroup<EyeVisionForm>> {
		return this.eyeFormGroup.controls.near_vision as FormArray;
	}

	public get intermediateVisitonFormArray(): FormArray<FormGroup<EyeVisionForm>> {
		return this.eyeFormGroup.controls.intermediate_vision as FormArray;
	}

	public get eyePressureFormArray(): FormArray<FormGroup<EyePressureForm>> {
		return this.eyeFormGroup.controls.eye_pressure as FormArray;
	}

	public get colorBlindnessFormArray(): FormArray<FormGroup<EyeBasicForm>> {
		return this.eyeFormGroup.controls.color_blindness as FormArray;
	}

	public get lightPerceptionFormArray(): FormArray<FormGroup<EyeBasicForm>> {
		return this.eyeFormGroup.controls.light_perception as FormArray;
	}

	private initEyeFormValues(): void {
		// const mappedData = OpdCheckupEyeFormModel.mapFromViewModel(this.eyeExamineValue ?? {});
		// this.eyeFormGroup.patchValue(mappedData);

		this.initDistanceVisionFormValues();
		this.initNearVisionFormValues();
		this.initIntermediateVisionFormValues();
		this.initEyePressureFormValues();
		this.initColorBlindnessFormValues();
		this.initLightPerceptionFormValues();
	}

	private initDistanceVisionFormValues(): void {
		const leftData = EyeVisionFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.LEFT_EYE,
			va: this.eyeExamineValue.distance_vision_va_left?.id,
			va_note: this.eyeExamineValue.distance_vision_note_left,
			ph: this.eyeExamineValue.distance_vision_ph_left?.id,
			ph_note: this.eyeExamineValue.distance_vision_ph_note_left
		});

		const rightData = EyeVisionFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.RIGHT_EYE,
			va: this.eyeExamineValue.distance_vision_va_right?.id,
			va_note: this.eyeExamineValue.distance_vision_note_right,
			ph: this.eyeExamineValue.distance_vision_ph_right?.id,
			ph_note: this.eyeExamineValue.distance_vision_ph_note_right
		});

		const leftFormGroup = this.fb.group<EyeVisionForm>(new EyeVisionForm());
		leftFormGroup.patchValue(leftData);
		const rightFormGroup = this.fb.group<EyeVisionForm>(new EyeVisionForm());
		rightFormGroup.patchValue(rightData);

		this.distanceVisitonFormArray.push(leftFormGroup);
		this.distanceVisitonFormArray.push(rightFormGroup);
	}

	private initNearVisionFormValues(): void {
		const leftData = EyeVisionFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.LEFT_EYE,
			va: this.eyeExamineValue.near_vision_va_left?.id,
			va_note: this.eyeExamineValue.near_vision_note_left,
			ph: this.eyeExamineValue.near_vision_ph_left?.id,
			ph_note: this.eyeExamineValue.near_vision_ph_note_left
		});

		const rightData = EyeVisionFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.RIGHT_EYE,
			va: this.eyeExamineValue.near_vision_va_right?.id,
			va_note: this.eyeExamineValue.near_vision_note_right,
			ph: this.eyeExamineValue.near_vision_ph_right?.id,
			ph_note: this.eyeExamineValue.near_vision_ph_note_right
		});

		const leftFormGroup = this.fb.group<EyeVisionForm>(new EyeVisionForm());
		leftFormGroup.patchValue(leftData);
		const rightFormGroup = this.fb.group<EyeVisionForm>(new EyeVisionForm());
		rightFormGroup.patchValue(rightData);

		this.nearVisitonFormArray.push(leftFormGroup);
		this.nearVisitonFormArray.push(rightFormGroup);
	}

	private initIntermediateVisionFormValues(): void {
		const leftData = EyeVisionFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.LEFT_EYE,
			va: this.eyeExamineValue.intermediate_vision_va_left?.id,
			va_note: this.eyeExamineValue.intermediate_vision_note_left,
			ph: this.eyeExamineValue.intermediate_vision_ph_left?.id,
			ph_note: this.eyeExamineValue.intermediate_vision_ph_note_left
		});

		const rightData = EyeVisionFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.RIGHT_EYE,
			va: this.eyeExamineValue.intermediate_vision_va_right?.id,
			va_note: this.eyeExamineValue.intermediate_vision_note_right,
			ph: this.eyeExamineValue.intermediate_vision_ph_right?.id,
			ph_note: this.eyeExamineValue.intermediate_vision_ph_note_right
		});

		const leftFormGroup = this.fb.group<EyeVisionForm>(new EyeVisionForm());
		leftFormGroup.patchValue(leftData);
		const rightFormGroup = this.fb.group<EyeVisionForm>(new EyeVisionForm());
		rightFormGroup.patchValue(rightData);

		this.intermediateVisitonFormArray.push(leftFormGroup);
		this.intermediateVisitonFormArray.push(rightFormGroup);
	}

	private initEyePressureFormValues(): void {
		const leftData = EyePressureFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.LEFT_EYE,
			pressure: this.eyeExamineValue.eye_pressure_left,
			note: this.eyeExamineValue.eye_pressure_note_left
		});

		const rightData = EyePressureFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.RIGHT_EYE,
			pressure: this.eyeExamineValue.eye_pressure_right,
			note: this.eyeExamineValue.eye_pressure_note_right
		});

		const leftFormGroup = this.fb.group<EyePressureForm>(new EyePressureForm());
		leftFormGroup.patchValue(leftData);
		const rightFormGroup = this.fb.group<EyePressureForm>(new EyePressureForm());
		rightFormGroup.patchValue(rightData);

		this.eyePressureFormArray.push(leftFormGroup);
		this.eyePressureFormArray.push(rightFormGroup);
	}

	private initColorBlindnessFormValues(): void {
		const leftData = EyeBasicFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.LEFT_EYE,
			result: this.eyeExamineValue.color_blindness_left?.id
		});

		const rightData = EyeBasicFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.RIGHT_EYE,
			result: this.eyeExamineValue.color_blindness_right?.id
		});

		const leftFormGroup = this.fb.group<EyeBasicForm>(new EyeBasicForm());
		leftFormGroup.patchValue(leftData);
		const rightFormGroup = this.fb.group<EyeBasicForm>(new EyeBasicForm());
		rightFormGroup.patchValue(rightData);

		this.colorBlindnessFormArray.push(leftFormGroup);
		this.colorBlindnessFormArray.push(rightFormGroup);
	}

	private initLightPerceptionFormValues(): void {
		const leftData = EyeBasicFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.LEFT_EYE,
			result: this.eyeExamineValue.light_perception_left?.id
		});

		const rightData = EyeBasicFormModel.mapFromViewModel({
			eye: OpdCheckupEyeFormEnum.RIGHT_EYE,
			result: this.eyeExamineValue.light_perception_right?.id
		});

		const leftFormGroup = this.fb.group<EyeBasicForm>(new EyeBasicForm());
		leftFormGroup.patchValue(leftData);
		const rightFormGroup = this.fb.group<EyeBasicForm>(new EyeBasicForm());
		rightFormGroup.patchValue(rightData);

		this.lightPerceptionFormArray.push(leftFormGroup);
		this.lightPerceptionFormArray.push(rightFormGroup);
	}
}
