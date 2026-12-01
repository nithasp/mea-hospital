import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatIconModule } from "@angular/material/icon";
import { MatSelectModule } from "@angular/material/select";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { CorpPatientBillingCodeHttpService } from "@shared/services/local-services/http/corp-patient-billing-code-http.service";
import { GovernmentManagementHttpServices } from "@shared/services/local-services/http/government-management-http.services";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { InsuranceManagementHttpServices } from "@shared/services/local-services/http/insurance-management-http.services";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { PayerTypeHttpService } from "@shared/services/local-services/http/payer-type-http.service";
import { ReportHttpService } from "@shared/services/local-services/http/report-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { GovernmentManagementWrapperServices } from "@shared/services/local-services/wrapper/government-management-wrapper.services";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { InsuranceManagementWrapperServices } from "@shared/services/local-services/wrapper/insurance-management-wrapper.services";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { ReportWrapperService } from "@shared/services/local-services/wrapper/report-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { DialogComponent } from "../../../ui/dialogs/dialog/dialog.component";
import { MasterDataHttpService } from "../setting/core/services/http/master-data-http.service";

import { AdtReportFiltersComponent } from "./adt-report-filters/adt-report-filters.component";
import { AppointmentReportFiltersComponent } from "./appointment-report-filters/appointment-report-filters.component";
import { DownloadViewConditionComponent } from "./downloaded-reports/download-view-condition/download-view-condition.component";
import { DownloadedReportsComponent } from "./downloaded-reports/downloaded-reports.component";
import { OpdAndIpdReportFiltersComponent } from "./opd-and-ipd-report-filters/opd-and-ipd-report-filters.component";
import { RegistrationReportFiltersComponent } from "./registration-report-filters/registration-report-filters.component";
import { ReportViewComponent } from "./report-view/report-view.component";
import { GetOneYearMaxDatePipe } from "./shared/pipes/get-one-year-max-date.pipe";
import { RegistrationReportHelper } from "./shared/report-helper/registration-report.helper";
import { FieldMappingsService } from "./shared/services/field-mappings.service";
import { ReportsLanguageService } from "./shared/services/language.service";
import { ReportRoutingModule } from "./report-routing.module";

@NgModule({
	declarations: [
		DownloadedReportsComponent,
		ReportViewComponent,
		RegistrationReportFiltersComponent,
		AppointmentReportFiltersComponent,
		OpdAndIpdReportFiltersComponent,
		AdtReportFiltersComponent,
		DownloadViewConditionComponent
	],
	providers: [
		ReportWrapperService,
		ReportHttpService,
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService,
		HospitalWrapperService,
		HospitalHttpService,
		RegistrationReportHelper,
		HospitalClinicStateService,
		MasterDataService,
		MasterDataHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		PayerTypeWrapperService,
		PayerTypeHttpService,
		InsuranceManagementWrapperServices,
		InsuranceManagementHttpServices,
		GovernmentManagementWrapperServices,
		GovernmentManagementHttpServices,
		CorpPatientBillingCodeWrapperService,
		CorpPatientBillingCodeHttpService,
		WardSetupWrapperService,
		WardSetupHttpService,
		ReportsLanguageService,
		FieldMappingsService
	],
	imports: [
		CommonModule,
		ReactiveFormsModule,
		ReportRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		TranslocoModule,
		BreadcrumbV2Component,
		ErrorHandlerComponent,
		CardComponent,
		ButtonComponent,
		GenericTableModule,
		ChipStatusComponent,
		SelectComponent,
		IconComponent,
		BlockInfoComponent,
		FiltersComboComponent,
		ChipComponent,
		InputRadioComponent,
		InputDateRangeComponent,
		InputCheckboxComponent,
		InputDateComponent,
		FlagComponent,
		InputTimeComponent,
		CascadeSelectComponent,
		TextBadgeComponent,
		LoaderContentComponent,
		GetOneYearMaxDatePipe,
		PageFiltersComponent,
		InputTextComponent,
		MatIconModule,
		MatSelectModule,
		MatFormFieldModule,
		PopoverModule,
		MatDialogModule,
		DialogComponent
	]
})
export class ReportModule {}
