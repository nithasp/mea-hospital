import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BuildingHttpService } from "@shared/services/local-services/http/building-http.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { FloorHttpService } from "@shared/services/local-services/http/floor-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { PatientOrderHttpService } from "@shared/services/local-services/http/patient-order-http.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";
import { WardSetupHttpService } from "@shared/services/local-services/http/ward-setup-item-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { FloorWrapperService } from "@shared/services/local-services/wrapper/floor-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { WardCreateComponent } from "./ward-create/ward-create.component";
import { WardListComponent } from "./ward-list/ward-list.component";
import { WardComponent } from "./ward.component";
import { WardRoutingModule } from "./ward-routing.module";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { CorpPharmacyCatalogWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic";
import { CorpPharmacyCatalogHttpService } from "@shared/services/local-services/http/corp-pharmacy-catalog-http.service";
import { WardFilterComboHelper } from "./ward-list/ward-list-filter-combo.helper";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";

@NgModule({
	providers: [
		WardSetupHttpService,
		WardSetupWrapperService,
		HospitalHttpService,
		HospitalWrapperService,
		HospitalClinicStateService,
		ClinicHttpService,
		ClinicWrapperService,
		BuildingWrapperService,
		BuildingHttpService,
		FloorHttpService,
		FloorWrapperService,
		OpdWrapperService,
		OpdHttpService,
		StaffWrapperService,
		StaffHttpService,
		PatientOrderWrapperService,
		PatientOrderHttpService,
		CorpPharmacyCatalogWrapperService,
		CorpPharmacyCatalogHttpService,
		WardFilterComboHelper
	],
	declarations: [WardComponent, WardListComponent, WardCreateComponent],
	imports: [
		CommonModule,
		WardRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		TranslocoModule,
		BreadcrumbComponent,
		PageModule,
		MatMenuModule,
		CardComponent,
		BlockInfoComponent,
		GenericTableModule,
		ButtonComponent,
		IconComponent,
		PageFiltersCompactComponent,
		ChipStatusComponent,
		ChipSetComponent,
		BreadcrumbV2Component,
		InputSlideToggleComponent,
		DialogComponent,
		SelectComponent,
		InputTextComponent,
		TextInfoComponent,
		IsEmptyPipe,
    PageFiltersComponent,
	FiltersComboComponent
	]
})
export class WardModule {}
