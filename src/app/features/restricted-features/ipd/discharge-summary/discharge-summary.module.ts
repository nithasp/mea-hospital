import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { DischargeSummaryComponent } from "./discharge-summary.component";
import { PatientInfoComponent } from "./patient-info/patient-info.component";
import { UploadDocumentComponent } from "./upload-document/upload-document.component";
import { OperationComponent } from "./operation/operation.component";
import { HomeMedicationOrderComponent } from "./home-medication-order/home-medication-order.component";
import { DischargeOrderComponent } from "./discharge-order/discharge-order.component";
import { ApprovedDoctorComponent } from "./approved-doctor/approved-doctor.component";
import { PatientStatusComponent } from "./patient-status/patient-status.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IpdDischargeSummaryHttpService } from "@shared/services/local-services/http/ipd-discharge-summary-http.service";
import { IpdDischargeSummaryWrapperService } from "@shared/services/local-services/wrapper/ipd-discharge-summary-wrapper.service";
import { DischargeSummaryRoutingModule } from "./discharge-summary-routing.module";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { LengthOfStayPipe } from "./patient-info/length-of-stay.pipe";
import { ExaminationDiagnosisComponent } from "../shared/examination-diagnosis/examination-diagnosis.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { UsageTemplateIconChipsPipe } from "./home-medication-order/usage-template.pipe";
import { PopoverModule } from "@ui/popover/popover.module";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { ReactiveFormsModule } from "@angular/forms";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { PdfViewerModule } from "ng2-pdf-viewer";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { MatMenuModule } from "@angular/material/menu";
import { ConcealPatientPipe } from "@shared/pipes/conceal-patient.pipe";
import { AgePipe } from "@shared/pipes/age.pipe";
import { OrRequestWrapperService } from "@shared/services/local-services/wrapper/or-request-wrapper.service";
import { OrRequestHttpService } from "@shared/services/local-services/http/or-request-http.service";
import { IpdAdmissionNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-admission-note-wrapper.service";
import { IpdAdmissionNoteHttpService } from "@shared/services/local-services/http/ipd-admission-note-http.service";
import { BlobToBlobUrlPipe } from "@shared/pipes/blob-to-blob-url.pipe";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { MatTooltipModule } from "@angular/material/tooltip";
import { AdmitRequestHttpService } from "@shared/services/local-services/http/admit-request-http.service";
import { AdmitRequestWrapperService } from "@shared/services/local-services/wrapper/admit-request-wrapper.service";

@NgModule({
	imports: [
		CommonModule,
		ReactiveFormsModule,
		DischargeSummaryRoutingModule,
		TranslocoModule,
		CardComponent,
		ErrorHandlerComponent,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		LoaderContentComponent,
		ExaminationDiagnosisComponent,
		GenericTableModule,
		BlockEmptyComponent,
		ChipSetComponent,
		ButtonComponent,
		IconComponent,
		PopoverModule,
		NotePopoverComponent,
		SelectComponent,
		InputDateComponent,
		InputTimeComponent,
		InputTextComponent,
		InputTextareaComponent,
		InputCheckboxComponent,
		FileUploadV2Component,
		PdfViewerModule,
		UpdateAtInfoV2Component,
		MatMenuModule,
		AvatarComponent,
		IsEmptyPipe,
		LengthOfStayPipe,
		UsageTemplateIconChipsPipe,
		PricePipe,
		NameTranslationPipe,
		AgePipe,
		ConcealPatientPipe,
		BlobToBlobUrlPipe,
		FormatDateTimePipe,
		ScrollDirective,
    MatTooltipModule
	],
	declarations: [
		DischargeSummaryComponent,
		PatientInfoComponent,
		UploadDocumentComponent,
		OperationComponent,
		HomeMedicationOrderComponent,
		PatientStatusComponent,
		ApprovedDoctorComponent,
		DischargeOrderComponent
	],
	providers: [
		IpdDischargeSummaryWrapperService,
		IpdDischargeSummaryHttpService,
		OrRequestWrapperService,
		OrRequestHttpService,
		IpdAdmissionNoteWrapperService,
		IpdAdmissionNoteHttpService,
		{ provide: TRANSLOCO_SCOPE, useValue: "ipd" },
    ConfirmationGuard,
    AdmitRequestWrapperService,
    AdmitRequestHttpService
	]
})
export class DischargeSummaryModule {}
