import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { PhysicalExamAndHistoryComponent } from "./physical-exam-and-history.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ReactiveFormsModule } from "@angular/forms";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { ChiefComplaintAndPatientIllnessComponent } from "./shared/ui/chief-complaint-and-patient-illness/chief-complaint-and-patient-illness.component";
import { PatientHistoryComponent } from "./shared/ui/patient-history/patient-history.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { InputFloatingLabelDirective } from "@shared/directives/input-floating-label.directive";
import { ExaminationDiagnosisComponent } from "../../shared/examination-diagnosis/examination-diagnosis.component";

@NgModule({
	imports: [
		CommonModule,
		ReactiveFormsModule,
		TranslocoModule,
		ErrorHandlerComponent,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		InputDateComponent,
		InputTimeComponent,
		InputTextComponent,
		InputTextareaComponent,
    SelectComponent,
    ChiefComplaintAndPatientIllnessComponent,
    ExaminationDiagnosisComponent,
    PatientHistoryComponent,
    LoaderContentComponent,
    InputFloatingLabelDirective
	],
	declarations: [PhysicalExamAndHistoryComponent],
	exports: [PhysicalExamAndHistoryComponent]
})
export class PhysicalExamAndHistoryModule {}
