import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { PatientListRoutingModule } from "./patient-list-routing.module";
import { PatientListLayoutComponent } from "./patient-list-layout/patient-list-layout.component";
import { PageLayoutsModule } from "../../../../layout/page-layouts/page-layouts.module";
import { HeaderModule } from "../../../../layout/header/header.module";
import { PageModule } from "../../../../layout/page/page.module";
import { TabLinksModule } from "../../../../ui/tabs/tab-links/tab-links.module";
import { BreadcrumbV2Component } from "../../../../shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { PatientListComponent } from "./patient-list.component";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "../../../../shared/components/wrapper/error-handler/error-handler.component";
import { CardComponent } from "../../../../ui/cards/card/card.component";
import { PageFiltersCompactComponent } from "../../../../shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { FiltersComboComponent } from "../../../../shared/components/wrapper/filters-combo/filters-combo.component";
import { ButtonComponent } from "../../../../ui/button/button.component";
import { GenericTableModule } from "../../../../ui/tables/generic-table/generic-table.module";
import { InputDateComponent } from "../../../../ui/controls/input-date/input-date.component";
import { CheckUpPatientListWrapperService } from "@shared/services/local-services/wrapper/check-up-patient-list-wrapper.service";
import { CheckUpPatientListHttpService } from "@shared/services/local-services/http/check-up-patient-list-http.service";
import { CorpMedicalPackageItemWrapperService } from "@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service";
import { CorpMedicalPackageItemHttpService } from "@shared/services/local-services/http/corp-medical-package-catalog-http.service";
import { SelectComponent } from "../../../../ui/controls/select/select.component";
import { CheckupProjectSetupWrapperService } from "@shared/services/local-services/wrapper/checkup-project-setup-wrapper.service";
import { CheckupProjectSetupHttpService } from "@shared/services/local-services/http/checkup-project-setup-http.service";
import { PatientListHelper } from "./patient-list.helper";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { ChipSetComponent } from "../../../../ui/chips/chip-set/chip-set.component";
import { IconComponent } from "../../../../ui/icon/icon.component";

@NgModule({
	declarations: [PatientListLayoutComponent, PatientListComponent],
	imports: [
		CommonModule,
		PatientListRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		TabLinksModule,
		BreadcrumbV2Component,
		TranslocoModule,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersCompactComponent,
		FiltersComboComponent,
		ButtonComponent,
		GenericTableModule,
		InputDateComponent,
		SelectComponent,
		ChipSetComponent,
		IconComponent
	],
	providers: [
		CheckUpPatientListWrapperService,
		CheckUpPatientListHttpService,
		CheckupProjectSetupWrapperService,
		CheckupProjectSetupHttpService,
		CorpMedicalPackageItemWrapperService,
		CorpMedicalPackageItemHttpService,
		PatientListHelper,
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService
	]
})
export class PatientListModule {}
