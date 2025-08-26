import {
	CalendarDateFormatter,
	CalendarModule,
	CalendarNativeDateFormatter,
	DateAdapter,
	DateFormatterParams
} from "angular-calendar";
import { adapterFactory } from "angular-calendar/date-adapters/date-fns";
import { CheckedInListComponent } from "src/app/features/restricted-features/registration/patient-list/checked-in-list/checked-in-list.component";
import { CompletedListComponent } from "src/app/features/restricted-features/registration/patient-list/completed-list/completed-list.component";
import { ContactMobileNumbersCardComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/contact-information-form/contact-mobile-numbers-form/contact-mobile-numbers-card/contact-mobile-numbers-card.component";
import { CreateVisitFormComponent } from "src/app/features/restricted-features/registration/patient-list/register-patient/creat-visit-form/create-visit-form.component";

import { CdkDrag, CdkDragHandle, CdkDropList } from "@angular/cdk/drag-drop";
import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatInputModule } from "@angular/material/input";
import { MatMenuModule } from "@angular/material/menu";
import { MatRadioModule } from "@angular/material/radio";
import { MatTabsModule } from "@angular/material/tabs";
import { MatTooltipModule } from "@angular/material/tooltip";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { ProfileHeaderComponent } from "@layout/profile-header/profile-header.component";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { AddressBlockModule } from "@shared/components/feature/address-block/address-block.module";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { PatientDrawerComponent } from "@shared/components/feature/patient-drawer/patient-drawer.component";
import { RelationContactPersonBlockModule } from "@shared/components/feature/relation-contact-person-block/relation-contact-person-block.module";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { BlockTimelineComponent } from "@shared/components/wrapper/block-timeline/block-timeline.component";
import { BulkImportComponent } from "@shared/components/wrapper/bulk-import/bulk-import.component";
import { CalendarComponent } from "@shared/components/wrapper/calendar/calendar.component";
import { CustomizeTableComponent } from "@shared/components/wrapper/customize-table/customize-table.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { InstitutionTypeWrapperComponent } from "@shared/components/wrapper/institution-type-wrapper/institution-type-wrapper.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { NoteAlertComponent } from "@shared/components/wrapper/note-alert/note-alert.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { PaymentTypeCardsComponent } from "@shared/components/wrapper/payment-type-cards/payment-type-cards.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { TimeSlotComponent } from "@shared/components/wrapper/time-slot/time-slot.component";
import { InputMaskDirective } from "@shared/directives/input-mask.directive";
import { DeadPatientGuard } from "@shared/guards/dead-patient.guard";
import { AddressTranslationPipe } from "@shared/pipes/address-translation.pipe";
import { AgePipe } from "@shared/pipes/age.pipe";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { ConcealPatientPipe } from "@shared/pipes/conceal-patient.pipe";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { MeaService } from "@shared/services/local-services/http/mea.service";
import { MedicalRecordManagementHttpService } from "@shared/services/local-services/http/medical-record-management-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { ScheduleMasterHttpService } from "@shared/services/local-services/http/schedule-master-http.service";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";
import { MeaWrapperService } from "@shared/services/local-services/wrapper/mea-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AttachmentViewComponent } from "@ui/attachment-view/attachment-view.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BarcodeComponent } from "@ui/barcode/barcode.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputFormattedComponent } from "@ui/controls/input-formatted/input-formatted.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextEditorComponent } from "@ui/controls/input-text-editor/input-text-editor.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { QrCodeComponent } from "@ui/qr-code/qr-code.component";
import { QrScannerComponent } from "@ui/qr-scanner/qr-scanner.component";
import { StepperComponent } from "@ui/stepper/stepper.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { BreadcrumbV2Component } from "../../../../shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { FlagComponent } from "../../../../ui/flag/flag.component";

import { AppointmentListComponent } from "./appointment-list/appointment-list.component";
import { CardReaderDialogComponent } from "./card-reader-dialog/card-reader-dialog.component";
import { CardReaderPatientMergeDialogComponent } from "./card-reader-patient-merge-dialog/card-reader-patient-merge-dialog.component";
import { CardReaderPatientNotFoundComponent } from "./card-reader-patient-not-found/card-reader-patient-not-found.component";
import { CardReaderReconnectDialogComponent } from "./card-reader-reconnect-dialog/card-reader-reconnect-dialog.component";
import { KioskRegistrationModule } from "./kiosk-registration/kiosk-registation.module";
import { MassAddComponent } from "./mass-add/mass-add.component";
import { MassAddListComponent } from "./mass-add-list/mass-add-list.component";
import { MergePatientModalComponent } from "./merge-patient-modal/merge-patient-modal.component";
import { PatientCheckedInDialogComponent } from "./patient-checke-in-dialog/patient-checked-in-dialog.component";
import { GuideSlipComponent } from "./print-modal/guide-slip/guide-slip.component";
import { ContactInformationFormComponent } from "./register-patient/contact-information-form/contact-information-form.component";
import { ContactMobileNumbersFormComponent } from "./register-patient/contact-information-form/contact-mobile-numbers-form/contact-mobile-numbers-form.component";
import { CancelVisitDialogComponent } from "./register-patient/creat-visit-form/cancel-visit-dialog/cancel-visit-dialog.component";
import { CreateVisitCardComponent } from "./register-patient/creat-visit-form/create-visit-card/create-visit-card.component";
import { CreateVisitWrapperComponent } from "./register-patient/create-visit-wrapper/create-visit-wrapper.component";
import { PatientDocumentCardComponent } from "./register-patient/patient-document-form/patient-document-card/patient-document-card.component";
import { PatientDocumentFormComponent } from "./register-patient/patient-document-form/patient-document-form.component";
import { PatientInformationFormComponent } from "./register-patient/patient-information-form/patient-information-form.component";
import { PatientProfileSyncDialogComponent } from "./register-patient/patient-information-form/patient-profile-sync-dialog/patient-profile-sync-dialog.component";
import { PatientKinContactInformationFormComponent } from "./register-patient/patient-kin-contact-information-form/patient-kin-contact-information-form.component";
import { EditCreditCardModalComponent } from "./register-patient/patient-medical-benefit-form/patient-medical-benefit-card/edit-credit-card-modal/edit-credit-card-modal.component";
import { PatientMedicalBenefitCardComponent } from "./register-patient/patient-medical-benefit-form/patient-medical-benefit-card/patient-medical-benefit-card.component";
import { PatientMedicalBenefitFormComponent } from "./register-patient/patient-medical-benefit-form/patient-medical-benefit-form.component";
import { RegisterPatientComponent } from "./register-patient/register-patient.component";
import { DeletePatientDialogComponent } from "./registered-patient-list/delete-patient-dialog/delete-patient-dialog.component";
import { RegisteredPatientListComponent } from "./registered-patient-list/registered-patient-list.component";
import { ScanPatientDialogComponent } from "./scan-patient-dialog/scan-patient-dialog.component";
import { ViewPatientComponent } from "./view-patient/view-patient.component";
import { PatientListMainComponent } from "./patient-list-main.component";
import { PatientListRoutingModule } from "./patient-list-routing.module";

@NgModule({
	declarations: [
		PatientListMainComponent,
		RegisteredPatientListComponent,
		RegisterPatientComponent,
		PatientInformationFormComponent,
		PatientKinContactInformationFormComponent,
		PatientMedicalBenefitFormComponent,
		PatientMedicalBenefitCardComponent,
		PatientDocumentFormComponent,
		PatientDocumentCardComponent,
		ViewPatientComponent,
		MassAddComponent,
		MassAddListComponent,
		MergePatientModalComponent,
		CreateVisitFormComponent,
		CreateVisitWrapperComponent,
		CreateVisitCardComponent,
		AppointmentListComponent,
		CheckedInListComponent,
		CompletedListComponent,
		PatientCheckedInDialogComponent,
		ScanPatientDialogComponent,
		DeletePatientDialogComponent,
		ContactInformationFormComponent,
		ContactMobileNumbersCardComponent,
		ContactMobileNumbersFormComponent,
		CancelVisitDialogComponent,
		PatientProfileSyncDialogComponent,
		CardReaderDialogComponent,
		CardReaderPatientMergeDialogComponent,
		CardReaderPatientNotFoundComponent,
		CardReaderReconnectDialogComponent,
		EditCreditCardModalComponent
	],
	providers: [
		DeadPatientGuard,
		PatientWrapperService,
		PatientHttpService,
		MedicalRecordManagementWrapperService,
		MedicalRecordManagementHttpService,
		NIDCardReaderService,
		ScheduleMasterHttpService,
		ScheduleMasterWrapperService,
		MeaWrapperService,
		MeaService,
    AddressTranslationPipe
	],
	imports: [
		CommonModule,
		KioskRegistrationModule,
		PatientListRoutingModule,
		TranslocoModule,
		GuideSlipComponent,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbComponent,
		TabLinksModule,
		PageModule,
		SubHeaderComponent,
		PageFiltersComponent,
		ErrorHandlerComponent,
		CardComponent,
		GenericTableModule,
		ChipSetComponent,
		ButtonComponent,
		IconComponent,
		MatMenuModule,
		BlockEmptyComponent,
		StepperComponent,
		BlockInfoComponent,
		TextInfoComponent,
		InputCheckboxComponent,
		SelectComponent,
		InputTextComponent,
		InputRadioComponent,
		InputDateComponent,
		InputDateRangeComponent,
		InputTelComponent,
		InputTextareaComponent,
		AddressBlockModule,
		FileUploadComponent,
		FormActionWrapperComponent,
		CardInnerComponent,
		IsEmptyPipe,
		AttachmentViewComponent,
		ProgressStatusWrapperComponent,
		CommonDatePipe,
		BlockInfoDetailComponent,
		TextTitleComponent,
		MatInputModule,
		ReactiveFormsModule,
		InputFormattedComponent,
		NameTranslationPipe,
		ProfileHeaderComponent,
		MatTabsModule,
		PaymentTypeCardsComponent,
		TabComponent,
		AccordionModule,
		PersonComponent,
		TextBadgeComponent,
		CdkDropList,
		CdkDrag,
		CdkDragHandle,
		NoteAlertComponent,
		ModalComponent,
		MatDialogModule,
		PopoverModule,
		CustomizeTableComponent,
		AgeInfoComponent,
		LoaderContentComponent,
		TableBaseComponent,
		ChipStatusComponent,
		ProgressStatusWrapperComponent,
		AttachmentViewComponent,
		GroupSelectSearchComponent,
		RelationContactPersonBlockModule,
		CalendarComponent,
		InputCheckboxComponent,
		PageFiltersCompactComponent,
		AvatarComponent,
		AgePipe,
		PatientBannerModule,
		AvatarComponent,
		BarcodeComponent,
		QrCodeComponent,
		QrScannerComponent,
		MatTooltipModule,
		EntityUpdatedAtInfoComponent,
		DrawerComponent,
		BlockTimelineComponent,
		CalendarModule.forRoot(
			{
				provide: DateAdapter,
				useFactory: adapterFactory
			},
			{
				dateFormatter: {
					provide: CalendarDateFormatter,
					useClass: PatientListModule
				}
			}
		),
		BulkImportComponent,
		DialogComponent,
		CommonTimePipe,
		AddressTranslationPipe,
		CommonDateTimePipe,
		EntityUpdatedAtInfoComponent,
		MasterSelectComponent,
		ConcealPatientPipe,
		InputSlideToggleComponent,
		InputTextEditorComponent,
		InstitutionTypeWrapperComponent,
		PatientDrawerComponent,
		MatRadioModule,
		InputMaskDirective,
		FlagComponent,
		BreadcrumbV2Component,
		TimeSlotComponent,
		FormatDateTimePipe,
		InputTimeComponent
	],
	exports:[
		ContactMobileNumbersFormComponent
	]
})
export class PatientListModule extends CalendarNativeDateFormatter {
	override weekViewHour({ date, locale }: DateFormatterParams): string {
		return new Intl.DateTimeFormat("en", {
			hour: "numeric",
			minute: "2-digit"
		}).format(date);
	}

	override dayViewHour({ date, locale }: DateFormatterParams): string {
		return new Intl.DateTimeFormat("en", {
			hour: "numeric",
			minute: "2-digit"
		}).format(date);
	}
}
