import { CommonModule, TitleCasePipe } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ScheduleCalendarModule } from "@ui/schedule-calendar/schedule-calendar.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { CommonTimePipe } from "../../../../../shared/pipes/common-time.pipe";
import { ScheduleDoctorCalenderModule } from "../../../../../ui/schedule-doctor-calender/schedule-doctor-calender/schedule-doctor-calender.module";

import { AppointmentScheduleComponent } from "./appointment-schedule/appointment-schedule.component";
import { CreateAppointmentComponent } from "./create-appointment/create-appointment.component";
import { ScheduleListComponent } from "./schedule-list/schedule-list.component";
import { AppointmentPatientListPopupComponent } from "./shared/appointment-patient-list-popup/appointment-patient-list-popup.component";
import { AppointmentViewDrawerComponent } from "./shared/appointment-view-drawer/appointment-view-drawer.component";
import { DaysViewTemplateComponent } from "./shared/view-calender-template/days-view-template/days-view-template.component";
import { MonthsViewTemplateComponent } from "./shared/view-calender-template/months-view-template/months-view-template.component";
import { MultipleViewTemplateComponent } from "./shared/view-calender-template/multiple-view-template/multiple-view-template.component";
import { WeeksViewTemplateComponent } from "./shared/view-calender-template/weeks-view-template/weeks-view-template.component";
import { ScheduledRoutingModule } from "./scheduled-routing.module";
import { CalendarModule } from "angular-calendar";
import { IndividualPlanChipComponent } from "@ui/schedule-doctor-calender/schedule-doctor-calender/individual-plan-chip/individual-plan-chip.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { MatTooltipModule } from "@angular/material/tooltip";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { GroupByPipe } from "@shared/pipes/group-by.pipe";
import { FilterByPipe } from "@shared/pipes/filter-by.pipe";
import { AppointmentDiagnosisTemplateComponent } from "./shared/appointment-diagnosis-template/appointment-diagnosis-template.component";
import { AppointmentHistoryLogComponent } from "./shared/appointment-history-log/appointment-history-log.component";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { TranslateDataPipe } from "../../../../../shared/pipes/translate-data.pipe";

@NgModule({
	declarations: [
		ScheduleListComponent,
		CreateAppointmentComponent,
		AppointmentPatientListPopupComponent,
		AppointmentScheduleComponent,
		DaysViewTemplateComponent,
		WeeksViewTemplateComponent,
		MonthsViewTemplateComponent,
		MultipleViewTemplateComponent
	],
	imports: [
    CommonModule,
    ScheduledRoutingModule,
    PageModule,
    PatientBannerModule,
    PageLayoutsModule,
    HeaderModule,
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
    ChipComponent,
    ChipSetComponent,
    ChipStatusComponent,
    AvatarComponent,
    NotePopoverComponent,
    TitleCasePipe,
    InputDateRangeComponent,
    SelectComponent,
    FiltersComboComponent,
    BlockInfoComponent,
    FormsModule,
    ReactiveFormsModule,
    ScheduleCalendarModule,
    MatCardModule,
    MatDatepickerModule,
    InputDateComponent,
    InputTimeComponent,
    DialogComponent,
    AppointmentViewDrawerComponent,
    InputCheckboxComponent,
    CommonTimePipe,
    ScheduleDoctorCalenderModule,
    CalendarModule,
    IndividualPlanChipComponent,
    PopoverModule,
    MatTooltipModule,
    IsEmptyPipe,
    GroupByPipe,
    FilterByPipe,
    FormatDateTimePipe,
    AppointmentHistoryLogComponent,
    AppointmentDiagnosisTemplateComponent,
    TranslateDataPipe
]
})
export class ScheduledModule {}
