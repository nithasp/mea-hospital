import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StaffRoutingModule } from './staff-routing.module';
import { StaffListComponent } from './staff-list/staff-list.component';
import { StaffComponent } from './staff.component';

import { PageModule } from '@layout/page/page.module';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { HeaderModule } from '@layout/header/header.module';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { SubHeaderComponent } from '@layout/sub-header/sub-header.component';
import { TranslocoModule } from '@jsverse/transloco';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { CardComponent } from "@ui/cards/card/card.component";
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { PageFiltersCompactComponent } from '@shared/components/wrapper/page-filters-compact/page-filters-compact.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { MatMenuModule } from '@angular/material/menu';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';
import { ScheduleMasterWrapperService } from '@shared/services/local-services/wrapper/schedule-master-wrapper.service';
import { ScheduleMasterHttpService } from '@shared/services/local-services/http/schedule-master-http.service';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { HospitalHttpService } from '@shared/services/local-services/http/hospital-http.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { OpdHttpService } from '@shared/services/local-services/http/opd-http.service';
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { StaffFilterComboHelper } from './staff-list/staff-list-filter-combo.helper';
import { HospitalClinicStateService } from '@shared/services/local-services/state/hospital-clinic-state.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { DoctorScheduleDetailsComponent } from './doctor-schedule-details/doctor-schedule-details.component';
import { OtherStaffScheduleDetailsComponent } from './other-staff-schedule-details/other-staff-schedule-details.component';
import { StaffBannerComponent } from '@shared/components/feature/staff-banner/staff-banner.component';
import { ScheduleCalendarModule } from '@ui/schedule-calendar/schedule-calendar.module';
import { ScheduleSingleEventTemplateComponent } from '../shared/schedule-single-event-template/schedule-single-event-template.component';
import { ScheduleMonthSummaryTemplateComponent } from '../shared/schedule-month-summary-template/schedule-month-summary-template.component';
import { ScheduleMonthListComponent } from '../shared/schedule-month-list/schedule-month-list.component';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { ViewScheduleIntervalComponent } from '../shared/view-schedule-interval/view-schedule-interval.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { InputRadioComponent } from '@ui/controls/input-radio/input-radio.component';
import { InputTimeComponent } from '@ui/controls/input-time/input-time.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { AddStaffComponent } from './add-staff/add-staff.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { InputCheckboxComponent } from '@ui/controls/input-checkbox/input-checkbox.component';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { CreateScheduleComponent } from '../shared/create-schedule/create-schedule.component';
import { ViewScheduleComponent } from '../shared/view-schedule/view-schedule.component';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { ScheduleListComponent } from '../shared/schedule-list/schedule-list.component';
import { EditSchedulePlanComponent } from '../shared/edit-schedule-plan/edit-schedule-plan.component';
import { ScheduleSlotPatientListComponent } from '../shared/schedule-slot-patient-list/schedule-slot-patient-list.component';
import { CopyScheduleComponent } from '../shared/copy-schedule/copy-schedule.component';
import { ViewScheduleMasterComponent } from '../shared/view-schedule-master/view-schedule-master.component';
import { GeneralAdminHttpService } from '@shared/services/local-services/http/general-admin-http.service';
import { GeneralAdminWrapperService } from '@shared/services/local-services/wrapper/general-admin-wrapper.service';
import { ScheduleAllDayEventTemplateComponent } from '../shared/schedule-all-day-event-template/schedule-all-day-event-template.component';

@NgModule({
  declarations: [
    StaffListComponent,
    StaffComponent,
    DoctorScheduleDetailsComponent,
    OtherStaffScheduleDetailsComponent,
    AddStaffComponent
  ],
  providers: [
    ScheduleMasterWrapperService,
    ScheduleMasterHttpService,
		HospitalWrapperService,
    HospitalHttpService,
    HospitalClinicStateService,
    OpdWrapperService,
		OpdHttpService,
    StaffWrapperService,
		StaffHttpService,
    StaffFilterComboHelper,
		GeneralAdminHttpService,
		GeneralAdminWrapperService,
  ],
  imports: [
    CommonModule,
    StaffRoutingModule,
    PageModule,
    PageLayoutsModule,
    HeaderModule,
    MatCardModule,
    MatDialogModule,
    ScheduleCalendarModule,
    BreadcrumbV2Component,
    SubHeaderComponent,
    TranslocoModule,
    ErrorHandlerComponent,
    CardComponent,
    TabLinksModule,
    PageFiltersComponent,
    PageFiltersCompactComponent,
    GenericTableModule,
    ButtonComponent,
    IconComponent,
    MatMenuModule,
    FiltersComboComponent,
    ChipStatusComponent,
    StaffBannerComponent,
    ScheduleSingleEventTemplateComponent,
    ScheduleMonthSummaryTemplateComponent,
    ScheduleMonthListComponent,
    IsEmptyPipe,
    InputTextareaComponent,
    DrawerComponent,
    ChipSetComponent,
    UpdateAtInfoV2Component,
    FlagComponent,
    InputTextComponent,
    SelectComponent,
    CardInnerComponent,
    InputSlideToggleComponent,
    InputRadioComponent,
    InputTimeComponent,
    InputDateComponent,
    ViewScheduleComponent,
    DialogComponent,
    InputCheckboxComponent,
    CreateScheduleComponent,
    ViewScheduleIntervalComponent,
    ScheduleListComponent,
    CopyScheduleComponent,
    EditSchedulePlanComponent,
    ScheduleSlotPatientListComponent,
    ViewScheduleMasterComponent,
		ScheduleAllDayEventTemplateComponent
  ],
})
export class StaffModule { }
