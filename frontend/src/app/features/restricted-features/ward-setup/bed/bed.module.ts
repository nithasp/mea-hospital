import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BedRoutingModule } from './bed-routing.module';
import { BedComponent } from './bed.component';
import { BedListComponent } from './bed-list/bed-list.component';
import { AddBedComponent } from './add-bed/add-bed.component';
import { WardSetupWrapperService } from '@shared/services/local-services/wrapper/ward-setup-wrapper.service';
import { WardSetupHttpService } from '@shared/services/local-services/http/ward-setup-item-http.service';

import { TranslocoModule } from '@jsverse/transloco';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { MatMenuModule } from '@angular/material/menu';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { MatDialogModule } from '@angular/material/dialog';
import { ModalComponent } from '@ui/dialogs/modal/modal.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { ReactiveFormsModule } from '@angular/forms';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { AvatarComponent } from '@ui/avatar/avatar.component';
import { PopoverModule } from '@ui/popover/popover.module';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { UpdateAtInfoV2Component } from '@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
import { MatCardModule } from '@angular/material/card';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { BlockEmptyComponent } from '@ui/blocks/block-empty/block-empty.component';
import { CardComponent } from '@ui/cards/card/card.component';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { HeaderModule } from '@layout/header/header.module';
import { PageModule } from '@layout/page/page.module';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { PageFiltersCompactComponent } from '@shared/components/wrapper/page-filters-compact/page-filters-compact.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { InputRangeSliderComponent } from '@ui/controls/input-range-slider/input-range-slider.component';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { HospitalHttpService } from '@shared/services/local-services/http/hospital-http.service';
import { HospitalClinicStateService } from '@shared/services/local-services/state/hospital-clinic-state.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { OpdHttpService } from '@shared/services/local-services/http/opd-http.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { CorpServiceItemWrapperService } from '@shared/services/local-services/wrapper/corp-service-item-wrapper.service';
import { CorpServiceItemHttpService } from '@shared/services/local-services/http/corp-service-item-http.service';
import { SharedHttpService } from '@shared/services/global-services/http/shared-http.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { BuildingWrapperService } from '@shared/services/local-services/wrapper/building-wrapper.service';
import { BuildingHttpService } from '@shared/services/local-services/http/building-http.service';
import { FloorWrapperService } from '@shared/services/local-services/wrapper/floor-wrapper.service';
import { FloorHttpService } from '@shared/services/local-services/http/floor-http.service';
import { BedFilterComboHelper } from './bed-list/bed-list-filter-combo.helper';
import { CorpPharmacyCatalogWrapperService } from '@shared/services/local-services/wrapper/corp-pharmacy-catalog-wrapper.servic';
import { CorpPharmacyCatalogHttpService } from '@shared/services/local-services/http/corp-pharmacy-catalog-http.service';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';


@NgModule({
  declarations: [
    BedComponent,
    BedListComponent,
    AddBedComponent
  ],
  providers: [
    WardSetupWrapperService,
    WardSetupHttpService,
	HospitalWrapperService,
	HospitalHttpService, //hospital
	HospitalClinicStateService,
	OpdWrapperService, //department
	OpdHttpService,
	StaffWrapperService,
	StaffHttpService,
	CorpServiceItemWrapperService, //services-master(charges)
	CorpServiceItemHttpService,
	SharedHttpService,
	SharedWrapperService,
	BuildingWrapperService,
	BuildingHttpService,
	FloorWrapperService,
	FloorHttpService,
	CorpPharmacyCatalogWrapperService,
	CorpPharmacyCatalogHttpService,
	BedFilterComboHelper
  ],
  imports: [
    CommonModule,
    BedRoutingModule,
    TranslocoModule,
    PageLayoutsModule,
		HeaderModule,
		PageModule,
		BreadcrumbV2Component,
		ErrorHandlerComponent,
    CardComponent,
		PageFiltersComponent,
		ButtonComponent,
		IconComponent,
		ChipStatusComponent,
		MatMenuModule,
		LoaderContentComponent,
		MatDialogModule,
		ModalComponent,
		DialogComponent,
		ReactiveFormsModule,
		BlockInfoComponent,
		InputSlideToggleComponent,
		TextInfoComponent,
		SelectComponent,
		InputTextComponent,
		AvatarComponent,
		PopoverModule,
		ChipSetComponent,
		UpdateAtInfoV2Component,
		DrawerComponent,
		IsEmptyPipe,
		MatCardModule,
		CardInnerComponent,
		BlockEmptyComponent,
		PageFiltersCompactComponent,
		InputRangeSliderComponent,
		GenericTableModule,
		FiltersComboComponent
  ]
})
export class BedModule { }
