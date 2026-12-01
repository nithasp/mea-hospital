import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatTabsModule } from "@angular/material/tabs";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { SubHeaderComponent } from "@layout/sub-header/sub-header.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { MedicalRecordRequestModule } from "@shared/components/feature/request-patient-doc-dialog/medical-record-request.module";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { PageFiltersCompactTabsComponent } from "@shared/components/wrapper/page-filters-compact-tabs/page-filters-compact-tabs.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { ScrollDirective } from "@shared/directives/scroll.directive";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { MedicalRecordManagementHttpService } from "@shared/services/local-services/http/medical-record-management-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { AgeInfoComponent } from "../../../../shared/components/wrapper/age-info/age-info.component";

import { MedicalRecordActiveRequestsComponent } from "./medical-record-active-requests/medical-record-active-requests.component";
import { MedicalRecordAllRecordsComponent } from "./medical-record-all-records/medical-record-all-records.component";
import { MedicalRecordCompleteRecordsComponent } from "./medical-record-complete-records/medical-record-complete-records.component";
import { MedicalRecordDetailsDialogComponent } from "./medical-record-details-dialog/medical-record-details-dialog.component";
import { MedicalRecordDialogComponent } from "./medical-record-dialog/medical-record-dialog.component";
import { MedicalRecordLogHistoryPrintComponent } from "./medical-record-reports/medical-record-log-history-print/medical-record-log-history-print.component";
import { MedicalRecordRequestInfoPrintComponent } from "./medical-record-reports/medical-record-request-info-print/medical-record-request-info-print.component";
import { MedicalRecordViewLogDrawerComponent } from "./medical-record-view-log-drawer/medical-record-view-log-drawer.component";
import { MedicalRecordMgmtComponent } from "./medical-record-mgmt.component";
import { MedicalRecordMgmtRoutingModule } from "./medical-record-mgmt-routing.module";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { FormatDateTimePipe } from "../../../../shared/pipes/format-date-time.pipe";

@NgModule({
	declarations: [
		MedicalRecordMgmtComponent,
		MedicalRecordDialogComponent,
		MedicalRecordDetailsDialogComponent,
		MedicalRecordActiveRequestsComponent,
		MedicalRecordCompleteRecordsComponent,
		MedicalRecordAllRecordsComponent,
		MedicalRecordLogHistoryPrintComponent,
		MedicalRecordViewLogDrawerComponent
	],
	providers: [
    { provide: TRANSLOCO_SCOPE, useValue: "registration" },
		MedicalRecordManagementWrapperService,
		MedicalRecordManagementHttpService,
		CompanyWrapperService,
		CompanyHttpService
	],
	imports: [
		CommonModule,
		MedicalRecordMgmtRoutingModule,
		BreadcrumbComponent,
		CardComponent,
		EntityUpdatedAtInfoComponent,
		HeaderModule,
		LoaderContentComponent,
		PageLayoutsModule,
		PageModule,
		TabLinksModule,
		TranslocoModule,
		ErrorHandlerComponent,
		GenericTableModule,
		PageFiltersComponent,
		SubHeaderComponent,
		ButtonComponent,
		IconComponent,
		MatMenuModule,
		DialogComponent,
		MatDialogModule,
		InputCheckboxComponent,
		ChipSetComponent,
		TextInfoComponent,
		InputTextareaComponent,
		IsEmptyPipe,
		PersonComponent,
		CommonDatePipe,
		ModalComponent,
		InputTextComponent,
		SelectComponent,
		InputRadioComponent,
		InputDateComponent,
		PageFiltersCompactComponent,
		MedicalRecordRequestModule,
		DrawerComponent,
		FlagComponent,
		AccordionModule,
		ScrollDirective,
		AgeInfoComponent,
		PageFiltersCompactTabsComponent,
		MedicalRecordRequestInfoPrintComponent,
		MatTabsModule,
    NameTranslationPipe,
    FormatDateTimePipe
]
})
export class MedicalRecordMgmtModule {}
