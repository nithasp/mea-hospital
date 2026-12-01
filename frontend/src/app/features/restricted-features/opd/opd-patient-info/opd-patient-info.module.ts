import { PdfViewerModule } from "ng2-pdf-viewer";
import { NgxDocViewerModule } from "ngx-doc-viewer";
import { EventSchedulerDemoComponent } from "src/app/features/design-system/event-scheduler/event-scheduler.component";
import { ReDiagnosisDialogComponent } from "src/app/features/restricted-features/opd/opd-patient-info/chief-complaints/diagnosis/re-diagnosis-dialog/re-diagnosis-dialog.component";
import { PhysicalExaminationComponent } from "src/app/features/restricted-features/opd/opd-patient-info/physical-examination/physical-examination.component";
import { VisitSummaryComponent } from "src/app/features/restricted-features/opd/opd-patient-info/visit-summary/visit-summary.component";
import { NurseNoteComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/nurse-note/nurse-note.component";
import { CircumferenceComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/circumference/circumference.component";
import { EsiScoreComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/esi-score/esi-score.component";
import { FastingBloodSugarComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/fasting-blood-sugar/fasting-blood-sugar.component";
import { LmpComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/lmp/lmp.component";
import { VitalSignComparisonComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/vital-sign-comparison/vital-sign-comparison.component";
import { VitalsComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/vitals.component";
import { VitalsAndNurseNoteComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals-and-nurse-note.component";
import { PatientHttpService } from "src/app/shared/services/local-services/http/patient-http.service";
import { PatientWrapperService } from "src/app/shared/services/local-services/wrapper/patient-wrapper.service";

import { CdkDrag, CdkDragHandle, CdkDropList } from "@angular/cdk/drag-drop";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatDividerModule } from "@angular/material/divider";
import { MatListModule } from "@angular/material/list";
import { MatMenuModule } from "@angular/material/menu";
import { MatProgressBarModule } from "@angular/material/progress-bar";
import { MatTooltipModule } from "@angular/material/tooltip";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { AptCalendarLegendsComponent } from "@shared/components/feature/apt-calendar-legends/apt-calendar-legends.component";
import { LineChartComponent } from "@shared/components/feature/charts/line-chart/line-chart.component";
import { CommonPatientInfoComponent } from "@shared/components/feature/common-patient-info/common-patient-info.component";
import { DoctorInfoBlockComponent } from "@shared/components/feature/doctor-info-block/doctor-info-block.component";
import { DoctorSignBlockComponent } from "@shared/components/feature/doctor-sign-block/doctor-sign-block.component";
import { EditableTableCellComponent } from "@shared/components/feature/editable-table-cell/editable-table-cell.component";
import { ForwardToDoctorComponent } from "@shared/components/feature/forward-to-doctor/forward-to-doctor.component";
import { HospitalInfoBlockComponent } from "@shared/components/feature/hospital-info-block/hospital-info-block.component";
import { MedicationInfoBlockComponent } from "@shared/components/feature/medication-info-block/medication-info-block.component";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { DiagnosisDoctorNoteComponent } from "@shared/components/feature/patient-or-review/diagnosis-doctor-note/diagnosis-doctor-note.component";
import { PatientReviewComponent } from "@shared/components/feature/patient-review/patient-review.component";
import { PatientReviewTimelineComponent } from "@shared/components/feature/patient-review-timeline/patient-review-timeline.component";
import { RemarksComponent } from "@shared/components/feature/remarks/remarks.component";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { BtnCheckboxFilterComponent } from "@shared/components/wrapper/btn-checkbox-filter/btn-checkbox-filter.component";
import { BtnDateFilterComponent } from "@shared/components/wrapper/btn-date-filter/btn-date-filter.component";
import { ConsultAccordionListComponent } from "@shared/components/wrapper/consult-accordion-list/consult-accordion-list.component";
import { CustomizeTableComponent } from "@shared/components/wrapper/customize-table/customize-table.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { ManageFormsDrawerComponent } from "@shared/components/wrapper/manage-forms/manage-forms-drawer/manage-forms-drawer.component";
import { OrAccordionListComponent } from "@shared/components/wrapper/or-accordion-list/or-accordion-list.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { TimeSlotComponent } from "@shared/components/wrapper/time-slot/time-slot.component";
import { TimerComponent } from "@shared/components/wrapper/timer/timer.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { ExpandMenuDirective } from "@shared/directives/expand-menu.directive";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { StopPropagationDirective } from "@shared/directives/stop-propagation.directive";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { AddressTranslationPipe } from "@shared/pipes/address-translation.pipe";
import { AgePipe } from "@shared/pipes/age.pipe";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CompanyStateService } from "@shared/services/global-services/state/company-state.service";
import { AppointmentHttpService } from "@shared/services/local-services/http/appointment-http.service";
import { BuildingHttpService } from "@shared/services/local-services/http/building-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { CorpCatalogMasterHttpService } from "@shared/services/local-services/http/corp-catalog-master-http.service";
import { LabCatLogHttpService } from "@shared/services/local-services/http/corp-lab-catlog.service";
import { CorpPharmacyCatalogHttpService } from "@shared/services/local-services/http/corp-pharmacy-catalog-http.service";
import { CorpSupplyItemHttpService } from "@shared/services/local-services/http/corp-supply-item-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { NoteAlertHttpService } from "@shared/services/local-services/http/note-alert-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { PatientOrderHttpService } from "@shared/services/local-services/http/patient-order-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { CorpCatalogMasterWrapperService } from "@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { CorpSupplyItemWrapperService } from "@shared/services/local-services/wrapper/corp-supply-item-wrapper.service";
import { CropLabCatalogWrapperService } from "@shared/services/local-services/wrapper/crop-lab-catlog-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockActionDetailComponent } from "@ui/blocks/block-action-detail/block-action-detail.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ButtonToggleComponent } from "@ui/button-toggle/button-toggle.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { GroupCheckboxComponent } from "@ui/controls/group-checkbox/group-checkbox.component";
import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputMonthComponent } from "@ui/controls/input-month/input-month.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputSliderComponent } from "@ui/controls/input-slider/input-slider.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextEditorComponent } from "@ui/controls/input-text-editor/input-text-editor.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { MultilevelCheckboxComponent } from "@ui/controls/multilevel-checkbox/multilevel-checkbox.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { StackedFlagComponent } from "@ui/flag/stacked-flag/stacked-flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { ScheduleCalendarModule } from "@ui/schedule-calendar/schedule-calendar.module";
import { SignaturePadComponent } from "@ui/signature-pad/signature-pad.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { ConditionTemplateComponent } from "../../corporate-management/pharmacy-catalog/pharmacy-item/pharmacy-item-create/prescription-template/prescription-template-form/condition-template/condition-template.component";

import { ChiefComplaintsComponent } from "./chief-complaints/chief-complaints.component";
import { DiagnosisComponent } from "./chief-complaints/diagnosis/diagnosis.component";
import { DiagnosisCardComponent } from "./chief-complaints/diagnosis/diagnosis-card/diagnosis-card.component";
import { DoctorNoteComponent } from "./chief-complaints/doctor-note/doctor-note.component";
import { ProgressNoteComponent } from "./chief-complaints/progress-note/progress-note.component";
import { ConsultTransferComponent } from "./consult-transfer/consult-transfer.component";
import { ConsultAppointmentListComponent } from "./consult-transfer/consult-transfer-cerate-edit/consult-appointment-list/consult-appointment-list.component";
import { ConsultSameVisitCreateEditComponent } from "./consult-transfer/consult-transfer-cerate-edit/consult-same-visit-create-edit/consult-same-visit-create-edit.component";
import { ConsultTransferCerateEditComponent } from "./consult-transfer/consult-transfer-cerate-edit/consult-transfer-cerate-edit.component";
import { ConsultTransferTypeCreateEditComponent } from "./consult-transfer/consult-transfer-cerate-edit/consult-transfer-type-create-edit/consult-transfer-type-create-edit.component";
import { DentalTreatmentComponent } from "./dental-treatment/dental-treatment.component";
import { DentalTreamentFilterComboHelper } from "./dental-treatment/dental-treatment-filter.helpers";
import { DentalTreatmentListComponent } from "./dental-treatment/dental-treatment-list/dental-treatment-list.component";
import { DentalTreatmentStatusComponent } from "./dental-treatment/dental-treatment-list/dental-treatment-status/dental-treatment-status.component";
import { FavoriteOrdersComponent } from "./dental-treatment/favorite-orders/favorite-orders.component";
import { FavoritesListModalComponent } from "./dental-treatment/favorites-list-modal/favorites-list-modal.component";
import { NewFavoritesModalComponent } from "./dental-treatment/new-favorites-modal/new-favorites-modal.component";
import { ReOrderTreatmentComponent } from "./dental-treatment/re-order-treatment/re-order-treatment.component";
import { OpdPatientSidebarComponent } from "./opd-patient-sidebar/opd-patient-sidebar.component";
import { PatientInfoLayoutComponent } from "./patient-info-layout/patient-info-layout.component";
import { PrintOptionDialogComponent } from "./visit-summary/print-option-dialog/print-option-dialog.component";
import { VisitSummaryReportComponent } from "./visit-summary/print-option-dialog/visit-summary-report/visit-summary-report.component";
import { AppointmentNoteComponent } from "./vitals-and-nurse-note/appointment-note/appointment-note.component";
import { AppointmentNoteDialogComponent } from "./vitals-and-nurse-note/appointment-note/appointment-note-dialog/appointment-note-dialog.component";
import { CompletedPatientDialogComponent } from "./vitals-and-nurse-note/completed-patient-dialog/completed-patient-dialog.component";
import { DeleteMedicalRecordsDialogComponent } from "./vitals-and-nurse-note/medical-records-dialog/delete-medical-records-dialog/delete-medical-records-dialog.component";
import { MedicalRecordsDialogComponent } from "./vitals-and-nurse-note/medical-records-dialog/medical-records-dialog.component";
import { ViewMedicalRecordsDialogComponent } from "./vitals-and-nurse-note/medical-records-dialog/view-medical-records-dialog/view-medical-records-dialog.component";
import { BloodPressureComponent } from "./vitals-and-nurse-note/vitals/blood-pressure/blood-pressure.component";
import { HeightWeightBmiComponent } from "./vitals-and-nurse-note/vitals/height-weight-bmi/height-weight-bmi.component";
import { PainScoreComponent } from "./vitals-and-nurse-note/vitals/pain-score/pain-score.component";
import { OpdPatientInfoComponent } from "./opd-patient-info.component";
import { OpdPatientInfoRoutingModule } from "./opd-patient-info-routing.module";
import { ReportsModule } from "@shared/components/feature/lab-radiology-reports/reports.module";
import { ReorderModificationsComponent } from './admit-request/reorder-modifications/reorder-modifications.component';
import { AdmissionOrderViewComponent } from './admit-request/admission-order-view/admission-order-view.component';
import { PatientOrderModule } from "./patient-order/patient-order.module";
import { OrderListModule } from "../../ipd/work-list/order-list/order-list.module";
import { ExaminationNoteModule } from "./examination-note/examination-note.module";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";

@NgModule({
	declarations: [
		OpdPatientInfoComponent,
		CompletedPatientDialogComponent,
		OpdPatientSidebarComponent,
		VitalsAndNurseNoteComponent,
		ChiefComplaintsComponent,
		PhysicalExaminationComponent,
		DiagnosisComponent,
		VitalSignComparisonComponent,
		HeightWeightBmiComponent,
		PainScoreComponent,
		NurseNoteComponent,
		EsiScoreComponent,
		CircumferenceComponent,
		FastingBloodSugarComponent,
		LmpComponent,
		VitalsComponent,
		AppointmentNoteComponent,
		AppointmentNoteDialogComponent,
		BloodPressureComponent,
		MedicalRecordsDialogComponent,
		DeleteMedicalRecordsDialogComponent,
		ReDiagnosisDialogComponent,
		ProgressNoteComponent,
		DoctorNoteComponent,
		ViewMedicalRecordsDialogComponent,
		PrintOptionDialogComponent,
		VisitSummaryReportComponent,
		DiagnosisCardComponent,
		ConsultTransferComponent,
		ConsultTransferCerateEditComponent,
		ConsultSameVisitCreateEditComponent,
		ConsultTransferTypeCreateEditComponent,
		DentalTreatmentComponent,
		DentalTreatmentListComponent,
		FavoriteOrdersComponent,
		ReOrderTreatmentComponent,
		NewFavoritesModalComponent,
		DentalTreatmentStatusComponent,
		FavoritesListModalComponent,
		ConsultAppointmentListComponent,
    ReorderModificationsComponent,
    AdmissionOrderViewComponent
	],
	providers: [
		PatientWrapperService,
		PatientHttpService,
		NoteAlertWrapperService,
		NoteAlertHttpService,
		StaffWrapperService,
		StaffHttpService,
		ProgressStatusWrapperService,
		OpdWrapperService,
		OpdHttpService,
		AppointmentWrapperService,
		AppointmentHttpService,
		CorpSupplyItemHttpService,
		CorpSupplyItemWrapperService,
		CorpCatalogMasterHttpService,
		CorpCatalogMasterWrapperService,
		LabCatLogHttpService,
		CropLabCatalogWrapperService,
		HospitalWrapperService,
		HospitalClinicStateService,
		HospitalHttpService,
		CorpPharmacyCatalogWrapperService,
		CorpPharmacyCatalogHttpService,
		BuildingHttpService,
		BuildingWrapperService,
		CompanyWrapperService,
		CompanyHttpService,
		CompanyStateService,
		ConfirmationGuard,
		PricePipe,
		DentalTreamentFilterComboHelper,
		PatientOrderHttpService,
		PatientOrderWrapperService,
	],
	exports: [
    AdmissionOrderViewComponent
  ],
	imports: [
		CommonModule,
		OpdPatientInfoRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
    OrderListModule,
    PatientOrderModule,
		HeaderModule,
		BreadcrumbComponent,
		PageModule,
		SubHeaderComponent,
		PatientBannerModule,
		IconComponent,
		InputCheckboxComponent,
		InputSlideToggleComponent,
		InputDateComponent,
		InputTextComponent,
		AvatarComponent,
		CustomizeTableComponent,
		InputSliderComponent,
		SelectComponent,
		ButtonComponent,
		ExpandMenuDirective,
		StopPropagationDirective,
		TextBadgeComponent,
		MatTooltipModule,
		DialogComponent,
		MatMenuModule,
		MatDialogModule,
		PatientReviewComponent,
		BlockInfoComponent,
		TableBaseComponent,
		GenericTableModule,
		SearchShortcutComponent,
		EntityUpdatedAtInfoComponent,
		CdkDropList,
		CdkDrag,
		CdkDragHandle,
		CommonDatePipe,
		IsEmptyPipe,
		ModalComponent,
		BlockInfoDetailComponent,
		CardComponent,
		InputTextareaComponent,
		BlockActionDetailComponent,
		ReactiveFormsModule,
		CommonDateTimePipe,
		InputTextEditorComponent,
		GroupSelectSearchComponent,
		LineChartComponent,
		FileUploadComponent,
		InputRadioComponent,
		InputTextareaComponent,
		ChipStatusComponent,
		InputMonthComponent,
		TextInfoComponent,
		InputMonthComponent,
		NgxDocViewerModule,
		ForwardToDoctorComponent,
		BlockEmptyComponent,
		ChipSetComponent,
		AccordionModule,
		InputDateRangeComponent,
		TextTitleComponent,
		LoaderContentComponent,
		ButtonToggleComponent,
		ManageFormsDrawerComponent,
		PersonComponent,
		AgeInfoComponent,
		SignaturePadComponent,
		PopoverModule,
		AddressTranslationPipe,
		UpdateAtInfoV2Component,
		EditableTableCellComponent,
		FlagComponent,
		PricePipe,
		CommonTimePipe,
		TimerComponent,
		CascadeSelectComponent,
		ConditionTemplateComponent,
		ScrollDirective,
		StackedFlagComponent,
		MedicationInfoBlockComponent,
		DoctorInfoBlockComponent,
		TabComponent,
		CommonPatientInfoComponent,
		RemarksComponent,
		HospitalInfoBlockComponent,
		DoctorSignBlockComponent,
		LoaderComponent,
		InputTimeComponent,
		ConsultAccordionListComponent,
		FileUploadV2Component,
		InputTelComponent,
		ScheduleCalendarModule,
		PageFiltersComponent,
		ErrorHandlerComponent,
		PageFiltersCompactComponent,
		DrawerComponent,
		GroupCheckboxComponent,
		BtnCheckboxFilterComponent,
		BtnDateFilterComponent,
		EventSchedulerDemoComponent,
		FiltersComboComponent,
		OrAccordionListComponent,
		TimeSlotComponent,
		OrAccordionListComponent,
		TabLinksModule,
		ProgressStatusWrapperComponent,
		MatDividerModule,
		ChipComponent,
		MatListModule,
		NotePopoverComponent,
		MultilevelCheckboxComponent,
		MatProgressBarModule,
		PatientReviewTimelineComponent,
		DiagnosisDoctorNoteComponent,
		ReportsModule,
		AgePipe,
		PdfViewerModule,
		PatientInfoLayoutComponent,
		AptCalendarLegendsComponent,
    ExaminationNoteModule,
    FormatDateTimePipe,
		VisitSummaryComponent
	]
})
export class OpdPatientInfoModule {}
