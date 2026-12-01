import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StationRoutingModule } from './station-routing.module';
import { StationComponent } from './station.component';
import { StationListComponent } from './station-list/station-list.component';

import { PageModule } from '@layout/page/page.module';
import { PatientBannerModule } from '@shared/components/feature/patient-banner/patient-banner.module';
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
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { OpdHttpService } from '@shared/services/local-services/http/opd-http.service';
import { ScheduleMasterHttpService } from '@shared/services/local-services/http/schedule-master-http.service';
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { HospitalClinicStateService } from '@shared/services/local-services/state/hospital-clinic-state.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { ScheduleMasterWrapperService } from '@shared/services/local-services/wrapper/schedule-master-wrapper.service';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { HospitalHttpService } from '@shared/services/local-services/http/hospital-http.service';
import { NurseStationWrapperService } from '@shared/services/local-services/wrapper/nurse-station-wrapper.service';
import { NurseStationHttpService } from '@shared/services/local-services/http/nurse-station-http.service';
import { StationScheduleDetailsComponent } from './station-schedule-details/station-schedule-details.component';
import { StationBannerComponent } from "@shared/components/feature/station-banner/station-banner.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { ScheduleSingleEventTemplateComponent } from "../shared/schedule-single-event-template/schedule-single-event-template.component";
import { ScheduleMonthSummaryTemplateComponent } from "../shared/schedule-month-summary-template/schedule-month-summary-template.component";
import { ScheduleMonthListComponent } from "../shared/schedule-month-list/schedule-month-list.component";
import { ScheduleCalendarModule } from "@ui/schedule-calendar/schedule-calendar.module";
import { CreateScheduleComponent } from "../shared/create-schedule/create-schedule.component";
import { AddStationComponent } from './add-station/add-station.component';
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { MatDialogModule } from '@angular/material/dialog';
import { ViewScheduleComponent } from '../shared/view-schedule/view-schedule.component';
import { ScheduleListComponent } from '../shared/schedule-list/schedule-list.component';

import { StaffFilterComboHelper } from './station-list/staff-list-filter-combo.helper';
import { EditSchedulePlanComponent } from '../shared/edit-schedule-plan/edit-schedule-plan.component';
import { ViewScheduleMasterComponent } from '../shared/view-schedule-master/view-schedule-master.component';
import { ScheduleAllDayEventTemplateComponent } from '../shared/schedule-all-day-event-template/schedule-all-day-event-template.component';
@NgModule({
    declarations: [
        StationComponent,
        StationListComponent,
        StationScheduleDetailsComponent,
        AddStationComponent,
    ],
    providers: [
        ScheduleMasterWrapperService,
        ScheduleMasterHttpService,
        HospitalHttpService,
        HospitalWrapperService,
        HospitalClinicStateService,
        OpdHttpService,
        OpdWrapperService,
        NurseStationWrapperService,
        NurseStationHttpService,
        StaffWrapperService,
        StaffFilterComboHelper,
        StaffHttpService,
        StaffWrapperService,
    ],
    imports: [
        CommonModule,
        StationRoutingModule,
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
        ChipStatusComponent,
        FiltersComboComponent,
        StationBannerComponent,
        InputTextareaComponent,
        IsEmptyPipe,
        ScheduleSingleEventTemplateComponent,
        ScheduleMonthSummaryTemplateComponent,
        ScheduleMonthListComponent,
        ScheduleCalendarModule,
        CreateScheduleComponent,
        DialogComponent,
        InputCheckboxComponent,
        InputTextComponent,
        MatDialogModule,
        ViewScheduleComponent,
        ScheduleListComponent,
        EditSchedulePlanComponent,
        ViewScheduleMasterComponent,
				ScheduleAllDayEventTemplateComponent
    ]
})
export class StationModule { }
