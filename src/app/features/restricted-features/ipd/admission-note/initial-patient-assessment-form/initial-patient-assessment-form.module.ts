import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { InitialPatientAssessmentFormComponent } from "./initial-patient-assessment-form.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { ReactiveFormsModule } from "@angular/forms";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InitialPatientAssessmentFormHelper } from "./shared/helpers/initial-patient-assessment-form.helper";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { PhysicalExaminationComponent } from "./shared/ui/physical-examination/physical-examination.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { InputFloatingLabelDirective } from "@shared/directives/input-floating-label.directive";
import { SelectComponent } from "@ui/controls/select/select.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { InitialPatientAssessmentFormRoutingModule } from "./initial-patient-assessment-form-routing.module";

@NgModule({
	imports: [
		CommonModule,
		ReactiveFormsModule,
		InitialPatientAssessmentFormRoutingModule,
		TranslocoModule,
		ErrorHandlerComponent,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		InputRadioComponent,
		InputTextComponent,
		InputDateComponent,
		InputTextareaComponent,
		CascadeSelectComponent,
		TextBadgeComponent,
		PhysicalExaminationComponent,
		AccordionModule,
		InputFloatingLabelDirective,
    SelectComponent,
    LoaderContentComponent
	],
	declarations: [InitialPatientAssessmentFormComponent],
	exports: [InitialPatientAssessmentFormComponent],
	providers: [ { provide: TRANSLOCO_SCOPE, useValue: "ipd" }, InitialPatientAssessmentFormHelper ]
})
export class InitialPatientAssessmentFormModule {}
