import { PatientJourneyComponent } from "src/app/features/restricted-features/opd/opd-patient/patient-journey/patient-journey.component";
import { StaffHttpService } from "src/app/shared/services/local-services/http/staff-http.service";
import { ProgressStatusWrapperService } from "src/app/shared/services/local-services/wrapper/progress-status-wrapper.service";
import { StaffWrapperService } from "src/app/shared/services/local-services/wrapper/staff-wrapper.service";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { ForwardToDoctorComponent } from "@shared/components/feature/forward-to-doctor/forward-to-doctor.component";
import { PatientHealthStatusModule } from "@shared/components/feature/patient-health-status/patient-health-status.module";
import { MedicalRecordRequestModule } from "@shared/components/feature/request-patient-doc-dialog/medical-record-request.module";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { CustomizeTableComponent } from "@shared/components/wrapper/customize-table/customize-table.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { ConcealPatientPipe } from "@shared/pipes/conceal-patient.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { SafeHtmlPipe } from "@shared/pipes/sanitize-html.pipe";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { QueueHttpService } from "@shared/services/local-services/http/queue-http-service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AttachmentViewComponent } from "@ui/attachment-view/attachment-view.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputMonthComponent } from "@ui/controls/input-month/input-month.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputYearComponent } from "@ui/controls/input-year/input-year.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { OpdPatientListComponent } from "./opd-patient-list/opd-patient-list.component";
import { PatientAddictionCardComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-addiction-form/patient-addiction-card/patient-addiction-card.component";
import { PatientAddictionFormComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-addiction-form/patient-addiction-form.component";
import { PatientAllergyCardComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-allergy-form/patient-allergy-card/patient-allergy-card.component";
import { PatientAllergyFormComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-allergy-form/patient-allergy-form.component";
import { PatientFamilyHistoryFormComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-family-history-form/patient-family-history-form.component";
import { PatientMedicalDetailsDialogComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-medical-details-dialog.component";
import { PatientPastHistoryCardComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-past-history-form/patient-past-history-card/patient-past-history-card.component";
import { PatientPastHistoryFormComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-past-history-form/patient-past-history-form.component";
import { PatientPregnancyFormComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-pregnancy-form/patient-pregnancy-form.component";
import { PatientSurgeryHistoryCardComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-sergery-history-form/patient-sergery-history-card/patient-surgery-history-card.component";
import { PatientSurgeryHistoryFormComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-sergery-history-form/patient-surgery-history-form.component";
import { PatientVaccinationCardComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-vaccination-form/patient-vaccination-card/patient-vaccination-card.component";
import { PatientVaccinationFormComponent } from "./opd-patient-list/patient-medical-details-dialog/patient-vaccination-form/patient-vaccination-form.component";
import { VaccinationHistoryDialogComponent } from "./opd-patient-list/vaccination-history-dialog/vaccination-history-dialog.component";
import { OpdPatientListWrapperComponent } from "./opd-patient-list-wrapper.component";
import { OpdPatientRoutingModule } from "./opd-patient-routing.module";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { QueueWrapperService } from "@shared/services/local-services/wrapper/queue-wrapper-service";
import { CorpPharmacyItemHttpService } from "@shared/services/local-services/http/corp-pharmacy-item-http.service";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { PdfViewerModule } from "ng2-pdf-viewer";
import { PatientAllergyDocumentPreviewComponent } from './opd-patient-list/patient-medical-details-dialog/patient-allergy-form/patient-allergy-document-preview/patient-allergy-document-preview.component';
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { PatientPregnancyCardComponent } from './opd-patient-list/patient-medical-details-dialog/patient-pregnancy-form/patient-pregnancy-card/patient-pregnancy-card.component';
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { PatientManagementWrapperService } from "@shared/services/local-services/wrapper/patient-management-wrapper.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { PatientManagementHttpService } from "@shared/services/local-services/http/patient-management-http.service";
import { QueueActionButtonComponent } from "@shared/components/feature/queue-action-button/queue-action-button.component";

@NgModule({
	declarations: [
		OpdPatientListWrapperComponent,
		OpdPatientListComponent,
		PatientJourneyComponent,
		PatientMedicalDetailsDialogComponent,
		PatientAllergyFormComponent,
		PatientAllergyCardComponent,
		VaccinationHistoryDialogComponent,
		PatientPregnancyFormComponent,
		PatientPastHistoryFormComponent,
		PatientPastHistoryCardComponent,
		PatientFamilyHistoryFormComponent,
		PatientSurgeryHistoryFormComponent,
		PatientSurgeryHistoryCardComponent,
		PatientVaccinationFormComponent,
		PatientVaccinationCardComponent,
		PatientAddictionFormComponent,
		PatientAddictionCardComponent,
    PatientAllergyDocumentPreviewComponent,
    PatientPregnancyCardComponent
	],
	imports: [
		CommonModule,
		OpdPatientRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbComponent,
		PageModule,
		TabLinksModule,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersCompactComponent,
		GenericTableModule,
		PersonComponent,
		ChipSetComponent,
		TextBadgeComponent,
		IconComponent,
		ButtonComponent,
		InputDateComponent,
		BlockInfoDetailComponent,
		ChipSetComponent,
		MatMenuModule,
		FlagComponent,
		AvatarComponent,
		InputRadioComponent,
		SelectComponent,
		IsEmptyPipe,
		AgeInfoComponent,
		PopoverModule,
		TextInfoComponent,
		TabComponent,
		CardInnerComponent,
		ModalComponent,
		AccordionModule,
		BlockInfoComponent,
		DrawerComponent,
		InputCheckboxComponent,
		InputTextComponent,
		ScrollDirective,
		InputTextareaComponent,
		FormActionWrapperComponent,
		TableBaseComponent,
		InputSlideToggleComponent,
		LoaderContentComponent,
		CommonDatePipe,
		AttachmentViewComponent,
		PatientHealthStatusModule,
		CustomizeTableComponent,
		SearchShortcutComponent,
		InputYearComponent,
		MedicalRecordRequestModule,
		ForwardToDoctorComponent,
		MatDialogModule,
		InputMonthComponent,
		ChipComponent,
		GroupSelectSearchComponent,
		SafeHtmlPipe,
		ConcealPatientPipe,
		EntityUpdatedAtInfoComponent,
    FileUploadV2Component,
    TextTitleComponent,
    ProgressStatusWrapperComponent,
    PdfViewerModule,
		MasterSelectComponent,
    ChipStatusComponent,
    ChipComponent,
    FormatDateTimePipe,
    LoaderComponent,
    QueueActionButtonComponent
	],
	providers: [
		CompanyWrapperService,
		CompanyHttpService,
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService,
    QueueWrapperService,
    QueueHttpService,
		ProgressStatusWrapperService,
		PatientWrapperService,
		PatientHttpService,
		HospitalClinicStateService,
    CorpPharmacyItemWrapperService,
    CorpPharmacyItemHttpService,
    PatientManagementWrapperService,
	  SharedWrapperService,
    PatientManagementHttpService
	]
})
export class OpdPatientModule {}
