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
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { SharedHttpService } from "@shared/services/global-services/http/shared-http.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { IpdHttpService } from "@shared/services/local-services/http/ipd-http.service";
import { PatientManagementHttpService } from "@shared/services/local-services/http/patient-management-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { IpdWrapperService } from "@shared/services/local-services/wrapper/ipd-wrapper.service.";
import { PatientManagementWrapperService } from "@shared/services/local-services/wrapper/patient-management-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { PatientListLayoutComponent } from "./patient-list-layout/patient-list-layout.component";
import { PatientListComponent } from "./patient-list.component";
import { PatientListRoutingModule } from "./patient-list-routing.module";

@NgModule({
	declarations: [PatientListComponent, PatientListLayoutComponent],
	providers: [
		IpdWrapperService,
		IpdHttpService,
		StaffWrapperService,
		StaffHttpService,
		CompanyWrapperService,
		CompanyHttpService,
		WardSetupWrapperService,
		WardSetupHttpService,
		PatientManagementWrapperService,
		PatientManagementHttpService,
		SharedHttpService,
		SharedWrapperService
	],
	imports: [
		CommonModule,
		PatientListRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		TranslocoModule,
		BreadcrumbV2Component,
		TabLinksModule,
		InnerSideMenuComponent,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersComponent,
		PageFiltersCompactComponent,
		GenericTableModule,
		ButtonComponent,
		IconComponent,
		MatMenuModule,
		FiltersComboComponent,
		ChipStatusComponent,
		ChipSetComponent,
		SelectComponent,
		MatTooltipModule
	]
})
export class PatientListModule {}
