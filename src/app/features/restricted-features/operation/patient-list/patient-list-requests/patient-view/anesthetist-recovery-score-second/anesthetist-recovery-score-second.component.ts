import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	AnesthetistRecoveryScoreSecondBasicFormDataModel,
	AnesthetistRecoveryScoreSecondBasicFormModel
} from "@shared/models/forms/anesthetist-recovery-score-second.form";
import { VitalsBasePayload, VitalsPayload } from "@shared/models/payload/patient-data.payload";
import { AnesthetistRecoveryScoreSecondBaseView } from "@shared/models/view/anesthetic.view";

import { IsEmptyPipe } from "../../../../../../../shared/pipes/is-empty.pipe";
import { ButtonComponent } from "../../../../../../../ui/button/button.component";
import { InputSlideToggleComponent } from "../../../../../../../ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "../../../../../../../ui/controls/input-text/input-text.component";
import { IconComponent } from "../../../../../../../ui/icon/icon.component";
import { TableBaseComponent } from "../../../../../../../ui/tables/table-base/table-base.component";
import { SumAnesthetistRecoveryScorePipe } from "./sum-anesthetist-recovery-score.pipe";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";

@Component({
	standalone: true,
	selector: "app-anesthetist-recovery-score-second",
	templateUrl: "./anesthetist-recovery-score-second.component.html",
	styleUrls: ["./anesthetist-recovery-score-second.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }],
	imports: [
		TableBaseComponent,
		InputTextComponent,
		InputSlideToggleComponent,
		ButtonComponent,
		IconComponent,
		IsEmptyPipe,
		ReactiveFormsModule,
		TranslocoModule,
		CommonModule,
		SumAnesthetistRecoveryScorePipe,
		InputTimeComponent
	]
})
export class AnesthetistRecoveryScoreSecondComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() vitalTypeConfig: { [typeEnum: string]: number } = {};
	@Input() vitalUnitConfig: { [unitEnum: string]: number } = {};
	@Input() vitalApiData: AnesthetistRecoveryScoreSecondBaseView[] = [];

	@Output() vitalComparisonData: EventEmitter<AnesthetistRecoveryScoreSecondBasicFormDataModel[]> = new EventEmitter<
		AnesthetistRecoveryScoreSecondBasicFormDataModel[]
	>();
	@Output() vitalGroupRemoved: EventEmitter<string> = new EventEmitter<string>();

	basicFormArray: FormArray<FormGroup<AnesthetistRecoveryScoreSecondBasicFormModel>>;

	constructor(private formBuilder: FormBuilder) {
		super();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["vitalApiData"] && !changes["vitalApiData"].firstChange && changes["vitalApiData"].currentValue) {
			this.basicFormArray.clear();
			this.patchFormValues();
		}
	}

	basicVitalsTypeEnums() {
		return ["Time", "Nausea / Vomiting", "Pain (NRS)", "Bleeding", "RN", "Total  Discharge Score"];
	}

	ngOnInit() {
		this.basicFormArray = this.formBuilder.array<FormGroup<AnesthetistRecoveryScoreSecondBasicFormModel>>([]);
		if (this.vitalApiData?.length) {
			this.patchFormValues();
		} else {
			this.addDefaultBasicForm();
		}
	}

	patchFormValues() {
		this.vitalApiData.forEach(vitalData => {
			// const isExists = vitalData.vitals.find(vital =>
			// 	this.basicVitalsTypeEnums().includes(vital.vitalType.label as PmdTypeEnum)
			// );
			// if (!!isExists) {
			const defaultForm = this.formBuilder.group(new AnesthetistRecoveryScoreSecondBasicFormModel());
			// const vitalsDataConfig = _.keyBy(vitalData.vitals, "vitalType.label");
			defaultForm.patchValue({
				groupId: vitalData.id,
				idUlid: vitalData.idUlid,
				note: vitalData.note,
				isNoteAdded: !!vitalData.note,
				dateTime: vitalData.recordedDateTime,
				vitals: vitalData.vitals as any
			});
			this.basicFormArray.controls.push(defaultForm);
			// }
		});
		this.resetVitalComparisonData();
	}

	addDefaultBasicForm() {
		const defaultForm = this.formBuilder.group(new AnesthetistRecoveryScoreSecondBasicFormModel());
		// defaultForm.patchValue({
		// 	vitals: []
		// });
		this.basicFormArray.controls.push(defaultForm);
		this.basicFormArray.updateValueAndValidity();
	}

	onControlRemoved(control: FormGroup<AnesthetistRecoveryScoreSecondBasicFormModel>, index: number) {
		if (control.value.idUlid) {
			this.vitalGroupRemoved.emit(control.value.idUlid);
		}
		this.basicFormArray.removeAt(index);
	}

	onAddItem() {
		this.basicFormArray.markAllAsTouched();
		this.basicFormArray.updateValueAndValidity();
		if (!this.basicFormArray.invalid) {
			this.addDefaultBasicForm();
		}
	}

	resetVitalComparisonData() {
		const comparisonData: AnesthetistRecoveryScoreSecondBasicFormDataModel[] = [];
		this.basicFormArray.controls.forEach(control => {
			comparisonData.push(control.value as AnesthetistRecoveryScoreSecondBasicFormDataModel);
		});
		this.vitalComparisonData.emit(comparisonData);
	}

	getPayload(): VitalsPayload[] {
		this.basicFormArray.updateValueAndValidity();
		const vitalsPayload: VitalsPayload[] = [];
		const formValue = this.basicFormArray.value as AnesthetistRecoveryScoreSecondBasicFormDataModel[];
		if (formValue?.length) {
			formValue.forEach(item => {
				vitalsPayload.push({
					groupId: item.groupId as string,
					note: item.note as string,
					vitals: Object.values(item.vitals).map(vitalItem => VitalsBasePayload.mapFromFormDataModel(vitalItem as any))
				});
			});
		}
		return vitalsPayload;
	}
}
