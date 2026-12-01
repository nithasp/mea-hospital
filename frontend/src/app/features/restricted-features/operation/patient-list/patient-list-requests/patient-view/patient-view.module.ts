import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatRadioModule } from "@angular/material/radio";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { PatientInfoLayoutComponent } from "@shared/components/feature/patient-info-layout/patient-info-layout.component";
import { OrReviewsListComponent } from "@shared/components/feature/patient-or-review/or-reviews-list/or-reviews-list.component";
import { OrReviewComboFilter } from "@shared/components/feature/patient-or-review/or-reviews-list/or-reviews-list-tem-helper";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { FileUploadGalleryComponent } from "@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component";
import { FileUploadPdfImageComponent } from "@shared/components/wrapper/file-upload-pdf-image/file-upload-pdf-image.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { SharedHttpService } from "@shared/services/global-services/http/shared-http.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { LabCatLogHttpService } from "@shared/services/local-services/http/corp-lab-catlog.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { ORPatientListHttpService } from "@shared/services/local-services/http/or-patient-list-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { LabXRayService } from "@shared/services/local-services/http/lab-x-ray.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { GroupCheckboxComponent } from "@ui/controls/group-checkbox/group-checkbox.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { ScheduleCalendarModule } from "@ui/schedule-calendar/schedule-calendar.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { AnesthetistNoteV2Component } from "./anesthetist-note-v2/anesthetist-note-v2.component";
import { PostOperationFormComponent } from "./anesthetist-operation/post-operation/post-operation-form/post-operation-form.component";
import { PreOperationFormComponent } from "./anesthetist-operation/pre-operation/pre-operation-form/pre-operation-form.component";
import { CancelOrRequestComponent } from "./cancel-or-request/cancel-or-request.component";
import { NurseNoteComponent } from "./nurse-note/nurse-note.component";
import { PatientViewBaseComponent } from "./patient-view-base/patient-view-base.component";
import { RequestInformationViewComponent } from "./patient-view-base/request-information-view/request-information-view.component";
import { RequestScheduleViewComponent } from "./patient-view-base/request-schedule-view/request-schedule-view.component";
import { PatientViewLayoutComponent } from "./patient-view-layout/patient-view-layout.component";
import { RescheduleOrRequestComponent } from "./reschedule-or-request/reschedule-or-request.component";
import { SurgeonNoteComponent } from "./surgeon-note/surgeon-note.component";
import { TimeViewOrRequestComponent } from "./time-view-or-request/time-view-or-request.component";
import { PatientViewRouterModule } from "./patient-view.routing.module";
import { IntraOperationFormComponent } from "./anesthetist-operation/intra-operation/intra-operation-form/intra-operation-form.component";

@NgModule({
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "operation" },
		ORPatientListHttpService,
		ORPatientListWrapperService,
    LabXRayService,
		OpdWrapperService,
		OpdHttpService,
		CropLabCatalogWrapperService,
		LabCatLogHttpService,
		CorpCatalogMasterHttpService,
		SharedHttpService,
		SharedWrapperService,
		StaffWrapperService,
		StaffHttpService,
		OrReviewComboFilter,
		HospitalClinicStateService
	],
	declarations: [
		PatientViewLayoutComponent,
		RequestScheduleViewComponent,
		PatientViewBaseComponent,
		RequestInformationViewComponent,
		NurseNoteComponent,
		AnesthetistNoteV2Component,
		SurgeonNoteComponent,
		CancelOrRequestComponent,
		RescheduleOrRequestComponent
	],
	imports: [
		CommonModule,
		PatientViewRouterModule,
		TranslocoModule,
		BlockInfoComponent,
		TabComponent,
		ButtonComponent,
		IconComponent,
		IsEmptyPipe,
		ChipSetComponent,
		FileUploadV2Component,
		PatientInfoLayoutComponent,
		DialogComponent,
		TextInfoComponent,
		InputTextareaComponent,
		LoaderContentComponent,
		InputDateComponent,
		InputTimeComponent,
		AvatarComponent,
		ScheduleCalendarModule,
		FileUploadComponent,
		FileUploadGalleryComponent,
		FileUploadPdfImageComponent,
		InputRadioComponent,
		InputTextComponent,
		GenericTableModule,
		PopoverModule,
		CardComponent,
		UpdateAtInfoV2Component,
		SelectComponent,
		InputCheckboxComponent,
		TableBaseComponent,
		CommonDateTimePipe,
		CascadeSelectComponent,
		TextBadgeComponent,
		MatRadioModule,
		AccordionModule,
		PreOperationFormComponent,
		ReactiveFormsModule,
		PostOperationFormComponent,
		GroupCheckboxComponent,
		OrReviewsListComponent,
		TimeViewOrRequestComponent,
    IntraOperationFormComponent
	]
})
export class PatientViewModule {}
