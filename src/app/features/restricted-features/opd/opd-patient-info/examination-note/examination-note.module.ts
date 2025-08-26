import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ExaminationNoteRoutingModule } from './examination-note-routing.module';
import { ExaminNurseNoteComponent } from './examin-nurse-note/examin-nurse-note.component';
import { ExaminationAppointmentNoteComponent } from './examination-appointment-note/examination-appointment-note.component';
import { ExaminationDiagnosisComponent } from './examination-diagnosis/examination-diagnosis.component';
import { ExaminationDoctorNoteComponent } from './examination-doctor-note/examination-doctor-note.component';
import { ExaminationProgressNoteComponent } from './examination-progress-note/examination-progress-note.component';
import { ExaminationReviewTabsComponent } from './examination-review-tabs/examination-review-tabs.component';
import { ExamineChiefComplaintComponent } from './examine-chief-complaint/examine-chief-complaint.component';
import { VitalSignsComponent } from './vital-signs/vital-signs.component';
import { ExaminationDiagnosisItemComponent } from './examination-diagnosis/examination-diagnosis-item/examination-diagnosis-item.component';
import { ExaminationDiagnosisNoteComponent } from './examination-diagnosis/examination-diagnosis-note/examination-diagnosis-note.component';
import { ReDiagnosisComponent } from './examination-diagnosis/re-diagnosis/re-diagnosis.component';
import { ExaminationAppointmentNoteDialogComponent } from './examination-appointment-note/examination-appointment-note-dialog/examination-appointment-note-dialog.component';
import { ExaminationNoteComponent } from './examination-note.component';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { UpdateAtInfoV2Component } from '@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component';
import { SearchShortcutComponent } from '@shared/components/feature/search-shortcut/search-shortcut.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { PopoverModule } from '@ui/popover/popover.module';
import { ForwardToDoctorComponent } from '@shared/components/feature/forward-to-doctor/forward-to-doctor.component';
import { ModalComponent } from '@ui/dialogs/modal/modal.component';
import { GroupSelectSearchComponent } from '@ui/controls/group-select-search/group-select-search.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { TextBadgeComponent } from '@ui/text/text-badge/text-badge.component';
import { InputCheckboxComponent } from '@ui/controls/input-checkbox/input-checkbox.component';
import { BlockActionDetailComponent } from '@ui/blocks/block-action-detail/block-action-detail.component';
import { BlockEmptyComponent } from '@ui/blocks/block-empty/block-empty.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { MatMenuModule } from '@angular/material/menu';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { TabComponent } from '@ui/tabs/tab/tab.component';
import { InputRadioComponent } from '@ui/controls/input-radio/input-radio.component';
import { FileUploadV2Component } from '@shared/components/wrapper/file-upload v2/file-upload-v2.component';
import { BlockInfoDetailComponent } from '@ui/blocks/block-info-detail/block-info-detail.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { ProgressStatusWrapperComponent } from '@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { InputTimeComponent } from '@ui/controls/input-time/input-time.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { TextTitleComponent } from '@ui/text/text-title/text-title.component';
import { PatientReviewComponent } from '@shared/components/feature/patient-review/patient-review.component';
import { MatListModule } from '@angular/material/list';
import { SelectComponent } from '@ui/controls/select/select.component';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { ReactiveFormsModule } from '@angular/forms';
import { TableBaseComponent } from '@ui/tables/table-base/table-base.component';
import { CommonDateTimePipe } from '@shared/pipes/common-date-time.pipe';
import { CommonDatePipe } from '@shared/pipes/common-date.pipe';
import { MatDialogModule } from '@angular/material/dialog';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { OpdHttpService } from '@shared/services/local-services/http/opd-http.service';
import { PatientInfoLayoutComponent } from '../patient-info-layout/patient-info-layout.component';
import { GetMedicalCodeIdsPipe } from './examination-diagnosis/get-medical-code-ids.pipe';
import { InputMonthComponent } from '@ui/controls/input-month/input-month.component';
import { VitalSignsCompareChartComponent } from './vital-signs/vital-signs-compare-chart/vital-signs-compare-chart.component';
import { LineChartComponent } from '@shared/components/feature/charts/line-chart/line-chart.component';
import { ExaminationNoteHttpService } from '@shared/services/local-services/http/examination-note-http.service';
import { ExaminationNoteWrapperService } from '@shared/services/local-services/wrapper/examination-note-wrapper.service';
import { LoaderComponent } from '@ui/loaders/loader/loader.component';


@NgModule({
  declarations: [
    ExaminationNoteComponent,
    ExaminNurseNoteComponent,
    ExaminationAppointmentNoteComponent,
    ExaminationAppointmentNoteDialogComponent,
    ExaminationDiagnosisComponent,
    ExaminationDiagnosisItemComponent,
    ExaminationDiagnosisNoteComponent,
    ReDiagnosisComponent,
    ExaminationDoctorNoteComponent,
    ExaminationProgressNoteComponent,
    ExaminationReviewTabsComponent,
    ExamineChiefComplaintComponent,
    VitalSignsComponent,
		VitalSignsCompareChartComponent
  ],
  providers: [
    { provide: TRANSLOCO_SCOPE, useValue: "opd" },
    OpdHttpService,
    OpdWrapperService,
		ExaminationNoteHttpService,
		ExaminationNoteWrapperService,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatMenuModule,
    MatListModule,
    MatDialogModule,
    TranslocoModule,

    ExaminationNoteRoutingModule,
    PopoverModule,
    GenericTableModule,

    ButtonComponent,
    IconComponent,
    BlockInfoComponent,
    UpdateAtInfoV2Component,
    SearchShortcutComponent,
    InputTextareaComponent,
    ModalComponent,
    DialogComponent,
    GroupSelectSearchComponent,
    TextBadgeComponent,
    InputCheckboxComponent,
    BlockActionDetailComponent,
    BlockEmptyComponent,
    LoaderContentComponent,
    InputSlideToggleComponent,
    TabComponent,
    InputRadioComponent,
    FileUploadV2Component,
    BlockInfoDetailComponent,
    TextInfoComponent,
    ProgressStatusWrapperComponent,
    InputTextComponent,
    ChipStatusComponent,
    InputTimeComponent,
    InputDateComponent,
    TextTitleComponent,
    SelectComponent,
    ChipSetComponent,
    TableBaseComponent,
    GetMedicalCodeIdsPipe,
    ForwardToDoctorComponent,
    PatientReviewComponent,
    PatientInfoLayoutComponent,
		InputMonthComponent,
		LineChartComponent,
		LoaderComponent,

    CommonDateTimePipe,
    CommonDatePipe
  ]
})
export class ExaminationNoteModule { }
