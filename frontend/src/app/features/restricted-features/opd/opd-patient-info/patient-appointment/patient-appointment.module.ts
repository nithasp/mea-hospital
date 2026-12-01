import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { PatientAppointmentComponent } from './patient-appointment.component';
import { AppointmentCreateFormComponent } from './appointment-create-form/appointment-create-form.component';
import { AppointmentListComponent } from './appointment-list/appointment-list.component';
import { AppointmentPreorderComponent } from './appointment-preorder/appointment-preorder.component';
import { PatientAppointmentAccordionListComponent } from './patient-appointment-accordion-list/patient-appointment-accordion-list.component';
import { AppointmentCancelComponent } from './appointment-cancel/appointment-cancel.component';
import { AppointmentListEditComponent } from './appointment-list-edit/appointment-list-edit.component';
import { AppointmentDetailComponent } from './appointment-list/appointment-detail/appointment-detail.component';
import { PatientOrderModule } from '../patient-order/patient-order.module';
import { UpdateAtInfoV2Component } from '@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component';
import { PatientInfoLayoutComponent } from '../patient-info-layout/patient-info-layout.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { MatDialogModule } from '@angular/material/dialog';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { AptCalendarLegendsComponent } from '@shared/components/feature/apt-calendar-legends/apt-calendar-legends.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { PopoverModule } from '@ui/popover/popover.module';
import { ChipComponent } from '@ui/chips/chip/chip.component';
import { CardComponent } from '@ui/cards/card/card.component';
import { MatMenuModule } from '@angular/material/menu';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
import { AccordionModule } from '@ui/accordion/accordion.module';
import { BtnDateFilterComponent } from '@shared/components/wrapper/btn-date-filter/btn-date-filter.component';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';
import { BlockEmptyComponent } from '@ui/blocks/block-empty/block-empty.component';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { SearchShortcutComponent } from '@shared/components/feature/search-shortcut/search-shortcut.component';
import { TimeSlotComponent } from '@shared/components/wrapper/time-slot/time-slot.component';
import { PatientAppointmentHttpService } from '@shared/services/local-services/http/patient-appointment-http.service';
import { PatientAppointmentWrapperService } from '@shared/services/local-services/wrapper/patient-appointment-wrapper.service';
import { OpdHttpService } from '@shared/services/local-services/http/opd-http.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { PatientOrderWrapperService } from '@shared/services/local-services/wrapper/patient-order-wrapper.service';
import { PatientOrderHttpService } from '@shared/services/local-services/http/patient-order-http.service';
import { HospitalHttpService } from '@shared/services/local-services/http/hospital-http.service';
import { HospitalWrapperService } from '../../../setting/core/services/wrapper/hospital-wrapper.service';
import { HospitalClinicStateService } from '@shared/services/local-services/state/hospital-clinic-state.service';
import { CompanyHttpService } from '@shared/services/local-services/http/company-http.service';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { ScheduleMasterHttpService } from '@shared/services/local-services/http/schedule-master-http.service';
import { ScheduleMasterWrapperService } from '@shared/services/local-services/wrapper/schedule-master-wrapper.service';
import { PatientAppointmentRoutingModule } from './patient-appointment-routing.module';
import { AppointmentListFilterHelper } from './appointment-list/appointment-list-filter.helper';
import { AppointmentManagementHttpService } from '@shared/services/local-services/http/appointment-management-http.service';
import { AppointmentManagementWrapperService } from '@shared/services/local-services/wrapper/appointment-management-wrapper.service';
import { ReactiveFormsModule } from '@angular/forms';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { IpdAdmissionNoteWrapperService } from '@shared/services/local-services/wrapper/ipd-admission-note-wrapper.service';
import { IpdAdmissionNoteHttpService } from '@shared/services/local-services/http/ipd-admission-note-http.service';
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { AddressTranslationPipe } from '@shared/pipes/address-translation.pipe';



@NgModule({
  declarations: [
    PatientAppointmentComponent,
		AppointmentCreateFormComponent,
		AppointmentListComponent,
		AppointmentPreorderComponent,
    PatientAppointmentAccordionListComponent,
		AppointmentCancelComponent,
		AppointmentListEditComponent,
		AppointmentDetailComponent,
  ],
  imports: [
    CommonModule,
    PatientAppointmentRoutingModule,
    TranslocoModule,
    MatDialogModule,
    GenericTableModule,
    PopoverModule,
    MatMenuModule,
    AccordionModule,
    PatientOrderModule,
    LoaderContentComponent,
    DialogComponent,
    ButtonComponent,
    IconComponent,
    InputTextComponent,
    InputTextareaComponent,
    InputDateComponent,
    SelectComponent,
    BlockInfoComponent,
    ChipComponent,
    CardComponent,
    BlockEmptyComponent,
    ChipSetComponent,
    DrawerComponent,
    TimeSlotComponent,
    TextInfoComponent,
    ErrorHandlerComponent,
    UpdateAtInfoV2Component,
    PatientInfoLayoutComponent,
    AptCalendarLegendsComponent,
    BtnDateFilterComponent,
    FiltersComboComponent,
    SearchShortcutComponent,
    ReactiveFormsModule,
    IsEmptyPipe,
    InputRadioComponent
],
  providers: [
    PatientAppointmentHttpService,
    PatientAppointmentWrapperService,
    OpdHttpService,
    OpdWrapperService,
    StaffHttpService,
    StaffWrapperService,
    PatientOrderHttpService,
    PatientOrderWrapperService,
    HospitalWrapperService,
    HospitalHttpService,
    HospitalClinicStateService,
    CompanyHttpService,
    CompanyWrapperService,
    ScheduleMasterHttpService,
    ScheduleMasterWrapperService,
    AppointmentListFilterHelper,
		AppointmentManagementHttpService,
		AppointmentManagementWrapperService,
    IpdAdmissionNoteHttpService,
    IpdAdmissionNoteWrapperService,
    AddressTranslationPipe
  ]
})
export class PatientAppointmentModule { }
