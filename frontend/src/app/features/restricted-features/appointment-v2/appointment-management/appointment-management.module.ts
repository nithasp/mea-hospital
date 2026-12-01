import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { AppointmentManagementHttpService } from "@shared/services/local-services/http/appointment-management-http.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { PatientHttpService } from "@shared/services/local-services/http/patient-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { AppointmentManagementLayoutComponent } from "./appointment-management-layout/appointment-management-layout.component";
import { CompletedComponent } from "./completed/completed.component";
import { ScheduledComponent } from "./scheduled/scheduled.component";
import { AppointmentManagementRoutingModule } from "./appointment-management-routing.module";
import { PatientAppointmentMainHelper } from "./existing-patient-appointment-info/patient-appointment-main/patient-appointment-main.helper";
import { IconComponent } from "../../../../ui/icon/icon.component";
import { ButtonComponent } from "../../../../ui/button/button.component";
import { DoctorScheduleComponent } from "./doctor-schedule/doctor-schedule.component";
import { CardComponent } from "../../../../ui/cards/card/card.component";
import { BlockInfoComponent } from "../../../../ui/blocks/block-info/block-info.component";
import { SelectComponent } from "../../../../ui/controls/select/select.component";
import { InputDateComponent } from "../../../../ui/controls/input-date/input-date.component";
import { GenericTableModule } from "../../../../ui/tables/generic-table/generic-table.module";
import { AvatarComponent } from "../../../../ui/avatar/avatar.component";
import { DateNavigatorComponent } from "../../../../shared/components/feature/date-navigator/date-navigator.component";
import { ChipSetComponent } from "../../../../ui/chips/chip-set/chip-set.component";
import { RequestedComponent } from "./requested/requested.component";

@NgModule({
	providers: [
		AppointmentManagementWrapperService,
		AppointmentManagementHttpService,
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService,
		HospitalWrapperService,
		HospitalHttpService,
		HospitalClinicStateService,
		PatientWrapperService,
		PatientHttpService,
		CompanyWrapperService,
		CompanyHttpService,
    PatientAppointmentMainHelper
	],
	declarations: [ScheduledComponent, CompletedComponent, AppointmentManagementLayoutComponent, DoctorScheduleComponent,RequestedComponent],
	imports: [
    CommonModule,
    AppointmentManagementRoutingModule,
    PageLayoutsModule,
    BreadcrumbV2Component,
    TranslocoModule,
    TabLinksModule,
    PageModule,
    HeaderModule,
    IconComponent,
    ButtonComponent,
    CardComponent,
    BlockInfoComponent,
    SelectComponent,
    InputDateComponent,
    GenericTableModule,
    AvatarComponent,
    DateNavigatorComponent,
    ChipSetComponent
]
})
export class AppointmentManagementModule {}
