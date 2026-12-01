import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { IIpdAdmissionNoteInitialPatientAssessmentForm } from "@shared/models/forms/ipd-admission-note-initial-patient-assessment.form";
import { InitialPatientAssessmentFormHelper } from "../../helpers/initial-patient-assessment-form.helper";
import { TranslocoModule } from "@jsverse/transloco";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputFloatingLabelDirective } from "@shared/directives/input-floating-label.directive";

@Component({
	selector: "app-physical-examination",
	templateUrl: "./physical-examination.component.html",
	styleUrls: ["./physical-examination.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush,
	standalone: true,
	imports: [
		CommonModule,
		ReactiveFormsModule,
		TranslocoModule,
		InputTextComponent,
		InputRadioComponent,
		InputCheckboxComponent,
		AccordionModule,
		InputFloatingLabelDirective
	]
})
export class PhysicalExaminationComponent implements OnInit {
	@Input({ required: true }) form: FormGroup<IIpdAdmissionNoteInitialPatientAssessmentForm>;
	@Input() set triggerRefreshView(value: boolean) {
		this._cdr.markForCheck();
	}

	protected readonly respirationRadioData: Array<IRadio> =
		this._initialPatientAssessmentFormHelper.respirationRadioData;
	protected readonly heartRateRadioData: Array<IRadio> = this._initialPatientAssessmentFormHelper.heartRateRadioData;
	protected readonly urineRadioData: Array<IRadio> = this._initialPatientAssessmentFormHelper.urineRadioData;
	protected readonly urineCharacteristicRadioData: Array<IRadio> =
		this._initialPatientAssessmentFormHelper.urineCharacteristicRadioData;
	protected readonly breathingRadioData: Array<IRadio> = this._initialPatientAssessmentFormHelper.breathingRadioData;
	protected readonly normalAbnormalRadioData: Array<IRadio> =
		this._initialPatientAssessmentFormHelper.normalAbnormalRadioData;
	protected readonly yesNoRadioData: Array<IRadio> = this._initialPatientAssessmentFormHelper.yesNoRadioData;
	protected readonly enoughtNotEnoughtData: Array<IRadio> =
		this._initialPatientAssessmentFormHelper.enoughtNotEnoughtData;
	protected readonly singleOtherRadioData: Array<IRadio> =
		this._initialPatientAssessmentFormHelper.singleOtherRadioData;
	protected readonly facePainScoreRadioData: Array<IRadio> =
		this._initialPatientAssessmentFormHelper.facePainScoreRadioData;

	constructor(
		private _initialPatientAssessmentFormHelper: InitialPatientAssessmentFormHelper,
		private _cdr: ChangeDetectorRef
	) {}

	ngOnInit() {}
}
