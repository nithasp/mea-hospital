import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MatButtonModule } from "@angular/material/button";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { MatDialogModule } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { MatSidenavModule } from "@angular/material/sidenav";
import { MatTableModule } from "@angular/material/table";
import { MatTabsModule } from "@angular/material/tabs";
import { MatTooltipModule } from "@angular/material/tooltip";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { ImagePreviewV2Component } from "@shared/components/feature/image-preview-v2/image-preview.v2.component";
import { ReportsModule } from "@shared/components/feature/lab-radiology-reports/reports.module";
import { PatientBannerModule } from "@shared/components/feature/patient-banner/patient-banner.module";
import { AgeInfoComponent } from "@shared/components/wrapper/age-info/age-info.component";
import { BulkImportComponent } from "@shared/components/wrapper/bulk-import/bulk-import.component";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { NoteAlertComponent } from "@shared/components/wrapper/note-alert/note-alert.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { SharedScheduleMasterModule } from "../../appointment/shared/shared-schedule-master.module";
import { SharedModule } from "../../patient-relations/core/shared/shared.module";
import { RadiologySharedModule } from "../patient-investigation/shared/radiology-shared.module";
import { PatientSideMenuComponent } from "../patient-investigation/view-patient-details/patient-side-menu/patient-side-menu.component";

import { ReportComponent } from "./report/report.component";
import { RadiologyReportComponent } from "./view-patient-details/radiology-report/radiology-report.component";
import { ReportResultComponent } from "./view-patient-details/report-result/report-result.component";
import { ViewPatientDetailsComponent } from "./view-patient-details/view-patient-details.component";
import { ReportInvestigationRoutingModule } from "./report-entry-routing.module";
import { IpdAdmissionNoteHttpService } from "@shared/services/local-services/http/ipd-admission-note-http.service";
import { IpdAdmissionNoteWrapperService } from "@shared/services/local-services/wrapper/ipd-admission-note-wrapper.service";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

@NgModule({
	declarations: [
		ReportComponent,
		ViewPatientDetailsComponent,
		ReportResultComponent,
		RadiologyReportComponent
	],
	providers: [
		IpdAdmissionNoteHttpService,
		IpdAdmissionNoteWrapperService
	],
	imports: [
		ReportsModule,
		CommonModule,
		ReportInvestigationRoutingModule,
		PageLayoutsModule,
		BreadcrumbComponent,
		PageModule,
		HeaderModule,
		TabLinksModule,
		ButtonComponent,
		IconComponent,
		BulkImportComponent,
		ErrorHandlerComponent,
		PageFiltersComponent,
		CardComponent,
		SharedScheduleMasterModule,
		GenericTableModule,
		MatTooltipModule,
		PageFiltersCompactComponent,
		MatDatepickerModule,
		MatFormFieldModule,
		MatInputModule,
		MatSelectModule,
		PatientBannerModule,
		EntityUpdatedAtInfoComponent,
		NoteAlertComponent,
		TextInfoComponent,
		AgeInfoComponent,
		BlockInfoDetailComponent,
		MatSidenavModule,
		MatCheckboxModule,
		FormsModule,
		MatButtonModule,
		MatTabsModule,
		MatTableModule,
		FlagComponent,
		MatDialogModule,
		SharedModule,
		InputTextareaComponent,
		CommonDateTimePipe,
		SelectComponent,
		PopoverModule,
		BlockEmptyComponent,
		RadiologySharedModule,
		IsEmptyPipe,
		ImagePreviewV2Component,
		PatientSideMenuComponent,
		LoaderContentComponent
	]
})
export class ReportEntryModule {}
