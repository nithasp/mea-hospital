import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StockOverviewRoutingModule } from './stock-overview-routing.module';
import { TranslocoModule } from '@jsverse/transloco';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { PageModule } from '@layout/page/page.module';
import { HeaderModule } from '@layout/header/header.module';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { MatMenuModule } from '@angular/material/menu';
import { InnerSideMenuComponent } from '@shared/components/wrapper/inner-side-menu/inner-side-menu.component';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { ButtonComponent } from '@ui/button/button.component';
import { ChipComponent } from '@ui/chips/chip/chip.component';
import { IconComponent } from '@ui/icon/icon.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { CardComponent } from '@ui/cards/card/card.component';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AddressV2FormComponent } from '@shared/components/wrapper/address-form-v2/address-form-v2.component';
import { FileUploadV2Component } from '@shared/components/wrapper/file-upload v2/file-upload-v2.component';
import { FileUploadGalleryComponent } from '@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component';
import { UpdateAtInfoV2Component } from '@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { InputChipsComponent } from '@ui/chips/input-chips/input-chips.component';
import { InputCheckboxComponent } from '@ui/controls/input-checkbox/input-checkbox.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputRadioComponent } from '@ui/controls/input-radio/input-radio.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { PopoverModule } from '@ui/popover/popover.module';
import { TextBadgeComponent } from '@ui/text/text-badge/text-badge.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';

import { CreateStocksComponent } from './create-stocks/create-stocks.component';
import { StockOverviewListComponent } from './stock-overview-list/stock-overview-list.component';
import { StockLayoutComponent } from './stock-layout/stock-layout.component';
import { ChipStatusComponent } from "../../../../ui/chips/chip-status/chip-status.component";

import { InventoryMasterStockOverviewHttpServices } from '@shared/services/local-services/http/inventory-master-stock-overview-http.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { OpdHttpService } from '@shared/services/local-services/http/opd-http.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { InventoryMasterOtherSetupWrapperService } from '@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service';
import { InventoryMasterOtherSetupHttpService } from '@shared/services/local-services/http/inventory-master-other-setup-http.service';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { ClinicWrapperService } from '@shared/services/local-services/wrapper/clinic-wrapper.service';
import { ClinicHttpService } from '@shared/services/local-services/http/clinic-http.service';
import { CompanyHttpService } from '@shared/services/local-services/http/company-http.service';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { DepartmentHttpService } from '@shared/services/local-services/http/department-http.service';
import { DepartmentWrapperService } from '@shared/services/local-services/wrapper/department-wrapper.service';


@NgModule({
  declarations: [StockLayoutComponent,CreateStocksComponent,StockOverviewListComponent],
  providers: [
    AutocompleteService,
		InventoryMasterStockOverviewWrapperServices,
		InventoryMasterStockOverviewHttpServices,
    InventoryMasterOtherSetupWrapperService,
    InventoryMasterOtherSetupHttpService,
    HospitalHttpService,
    HospitalWrapperService,
    HospitalClinicStateService,
    OpdWrapperService,
    OpdHttpService,
    StaffWrapperService,
		StaffHttpService,
    ClinicHttpService,
    ClinicWrapperService,
    CompanyHttpService,
    CompanyWrapperService,
    DepartmentHttpService,
    DepartmentWrapperService
  ],
  imports: [
    CommonModule,
    StockOverviewRoutingModule,
    TranslocoModule,
    PageLayoutsModule,
    PageModule,
    HeaderModule,
    ErrorHandlerComponent,
    BreadcrumbV2Component,
    LoaderContentComponent,
    TabLinksModule,
    InnerSideMenuComponent,
    ChipComponent,
    GenericTableModule,
    CardComponent,
    BlockInfoComponent,
    ButtonComponent,
    IconComponent,
    MatMenuModule,
    PageFiltersComponent,
    FiltersComboComponent,
    InputSlideToggleComponent,
    ChipComponent,
    SelectComponent,
    TextInfoComponent,
    InputChipsComponent,
    PopoverModule,
    CardInnerComponent,
    InputDateComponent,
    InputTextareaComponent,
    InputTextComponent,
    FileUploadGalleryComponent,
    FileUploadV2Component,
    InputRadioComponent,
    TextBadgeComponent,
    FormsModule,
    ReactiveFormsModule,
    AddressV2FormComponent,
    InputCheckboxComponent,
    UpdateAtInfoV2Component,
    ChipStatusComponent
]
})
export class StockOverviewModule { }
