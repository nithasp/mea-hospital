import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { ORPatientListHttpService } from "@shared/services/local-services/http/or-patient-list-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { ScheduleCalendarModule } from "@ui/schedule-calendar/schedule-calendar.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { PatientListCompletedComponent } from "./patient-list-completed/patient-list-completed.component";
import { PatientListLayoutComponent } from "./patient-list-layout/patient-list-layout.component";
import { PatientListRequestsComponent } from "./patient-list-requests/patient-list-requests.component";
import { PatientListScheduledComponent } from "./patient-list-scheduled/patient-list-scheduled.component";
import { ScheduledChecKInDialogComponent } from "./patient-list-scheduled/scheduled-chec-k-in-dialog/scheduled-chec-k-in-dialog.component";
import { PatientListRoutingModule } from "./patient-list-routing.module";
import { PatientListFilterComponent } from './patient-list-filter/patient-list-filter.component';
import { OrRequestStatusComponent } from "@shared/components/wrapper/or-request/or-request-status/or-request-status.component";
import { OrAppointmentStatusComponent } from "@shared/components/wrapper/or-request/or-appointment-status/or-appointment-status.component";
import { QrBarCodeScannerComponent } from "@shared/components/feature/qr-bar-code-scanner/qr-bar-code-scanner.component";

@NgModule({
	providers: [
		ORPatientListHttpService,
		ORPatientListWrapperService,
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		StaffWrapperService,
		StaffHttpService
	],
	declarations: [
		PatientListLayoutComponent,
		PatientListRequestsComponent,
		PatientListScheduledComponent,
		PatientListCompletedComponent,
		ScheduledChecKInDialogComponent,
  PatientListFilterComponent
	],
	imports: [
		CommonModule,
		PatientListRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		TabLinksModule,
		TranslocoModule,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersCompactComponent,
		ButtonComponent,
		IconComponent,
		FlagComponent,
		GenericTableModule,
		InputSlideToggleComponent,
		IsEmptyPipe,
		ChipSetComponent,
		InputDateComponent,
		ScheduleCalendarModule,
		SelectComponent,
		MatMenuModule,
		PopoverModule,
		PageFiltersComponent,
		InputTextComponent,
		DialogComponent,
		TextInfoComponent,
		MatTooltipModule,
    OrRequestStatusComponent,
    OrAppointmentStatusComponent,
    QrBarCodeScannerComponent
	]
})
export class PatientListModule {}
