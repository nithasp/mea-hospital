import { PdfViewerModule } from "ng2-pdf-viewer";

import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatDividerModule } from "@angular/material/divider";
import { MatMenuModule } from "@angular/material/menu";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { DiagnosisDoctorNoteComponent } from "@shared/components/feature/patient-or-review/diagnosis-doctor-note/diagnosis-doctor-note.component";
import { OrReviewsListComponent } from "@shared/components/feature/patient-or-review/or-reviews-list/or-reviews-list.component";
import { OrReviewComboFilter } from "@shared/components/feature/patient-or-review/or-reviews-list/or-reviews-list-tem-helper";
import { SearchShortcutComponent } from "@shared/components/feature/search-shortcut/search-shortcut.component";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { BtnDateFilterComponent } from "@shared/components/wrapper/btn-date-filter/btn-date-filter.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { OrAccordionListComponent } from "@shared/components/wrapper/or-accordion-list/or-accordion-list.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { TimeSlotComponent } from "@shared/components/wrapper/time-slot/time-slot.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { StopPropagationDirective } from "@shared/directives/stop-propagation.directive";
import { AddressTranslationPipe } from "@shared/pipes/address-translation.pipe";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { BuildingHttpService } from "@shared/services/local-services/http/building-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { ORPatientListHttpService } from "@shared/services/local-services/http/or-patient-list-http.service";
import { OrRequestHttpService } from "@shared/services/local-services/http/or-request-http.service";
import { PatientCertificateAndFormsHttpService } from "@shared/services/local-services/http/patient-certificate-and-forms-http.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { OrRequestWrapperService } from "@shared/services/local-services/wrapper/or-request-wrapper.service";
import { PatientCertificateAndFormsWrapperService } from "@shared/services/local-services/wrapper/patient-certificate-and-forms-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ButtonToggleComponent } from "@ui/button-toggle/button-toggle.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { GroupCheckboxComponent } from "@ui/controls/group-checkbox/group-checkbox.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderComponent } from "@ui/loaders/loader/loader.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { ScheduleCalendarModule } from "@ui/schedule-calendar/schedule-calendar.module";
import { SignaturePadComponent } from "@ui/signature-pad/signature-pad.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

import { FileUploadV2Component } from "../../../../../shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { EventSchedulerDemoComponent } from "../../../../design-system/event-scheduler/event-scheduler.component";
import { PatientInfoLayoutComponent } from "../patient-info-layout/patient-info-layout.component";

import { CustomAppointmentComboFilterComponent } from "./or-request-appoinment-list/custom-appointment-combo-filter/custom-appointment-combo-filter.component";
import { OrAppointmentEditComponent } from "./or-request-appoinment-list/or-appointment-edit/or-appointment-edit.component";
import { OrRequestAppoinmentListComponent } from "./or-request-appoinment-list/or-request-appoinment-list.component";
import { OrRequestComboFilter } from "./or-request-appoinment-list/or-request-appointment-list-item.helper";
import { OrRequestAppointmentFormComponent } from "./or-request-appointment-form/or-request-appointment-form.component";
import { OrRequestVisitFormComponent } from "./or-request-visit-form/or-request-visit-form.component";
import { RoomViewDialogComponent } from "./or-request-visit-form/room-view-dialog/room-view-dialog.component";
import { ORRequestComponent } from "./orrequest.component";
import { OrrequestRoutingModule } from "./orrequest-routing.module";
import { IpdWrapperService } from "@shared/services/local-services/wrapper/ipd-wrapper.service.";
import { IpdHttpService } from "@shared/services/local-services/http/ipd-http.service";

@NgModule({
	declarations: [
		ORRequestComponent,
		OrRequestVisitFormComponent,
		OrRequestAppointmentFormComponent,
		OrRequestAppoinmentListComponent,
		CustomAppointmentComboFilterComponent,
		OrAppointmentEditComponent,
		RoomViewDialogComponent
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "opd" },
		OrRequestHttpService,
		OrRequestWrapperService,
		OpdHttpService,
		OpdWrapperService,
    IpdWrapperService,
    IpdHttpService,
		CompanyHttpService,
		CompanyWrapperService,
		AutocompleteService,
		BuildingHttpService,
		BuildingWrapperService,
		OrReviewComboFilter,
		ORPatientListHttpService,
		ORPatientListWrapperService,
		OrRequestComboFilter,
		PatientCertificateAndFormsWrapperService,
		PatientCertificateAndFormsHttpService,
		SharedWrapperService
	],
	imports: [
		CommonModule,
		OrrequestRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		IconComponent,
		InputCheckboxComponent,
		InputSlideToggleComponent,
		InputDateComponent,
		InputTextComponent,
		AvatarComponent,
		SelectComponent,
		ButtonComponent,
		TextBadgeComponent,
		DialogComponent,
		MatMenuModule,
		MatDialogModule,
		TableBaseComponent,
		CommonDatePipe,
		IsEmptyPipe,
		ChipSetComponent,
		PopoverModule,
		CascadeSelectComponent,
		MatDividerModule,
		ChipComponent,
		PatientInfoLayoutComponent,
		AccordionModule,
		BlockEmptyComponent,
		UpdateAtInfoV2Component,
		CardComponent,
		LoaderContentComponent,
		TextInfoComponent,
		TextTitleComponent,
		ButtonToggleComponent,
		InputTextareaComponent,
		EntityUpdatedAtInfoComponent,
		ModalComponent,
		PersonComponent,
		PdfViewerModule,
		AgeInfoComponent,
		AddressTranslationPipe,
		InputRadioComponent,
		SignaturePadComponent,
		InputTimeComponent,
		InputDateRangeComponent,
		LoaderComponent,
		SearchShortcutComponent,
		TabComponent,
		BlockInfoComponent,
		OrAccordionListComponent,
		GroupCheckboxComponent,
		OrReviewsListComponent,
		DiagnosisDoctorNoteComponent,
		GenericTableModule,
		BtnDateFilterComponent,
		FiltersComboComponent,
		ErrorHandlerComponent,
		EventSchedulerDemoComponent,
		ChipStatusComponent,
		TimeSlotComponent,
		InputTelComponent,
		ScrollDirective,
		ScheduleCalendarModule,
		FileUploadV2Component,
		StopPropagationDirective
	]
})
export class OrrequestModule {}
