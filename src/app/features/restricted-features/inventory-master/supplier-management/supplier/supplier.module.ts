import { NgModule } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';

import { SupplierRoutingModule } from './supplier-routing.module';
import { CreateSupplierComponent } from './create-supplier/create-supplier.component';
import { SupplierListComponent } from './supplier-list/supplier-list.component';

import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { HeaderModule } from '@layout/header/header.module';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { PageModule } from '@layout/page/page.module';
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { InnerSideMenuComponent } from '@shared/components/wrapper/inner-side-menu/inner-side-menu.component';
import { TranslocoModule } from '@jsverse/transloco';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { CardComponent } from '@ui/cards/card/card.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { MatMenuModule } from '@angular/material/menu';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { ChipComponent } from '@ui/chips/chip/chip.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { InputChipsComponent } from '@ui/chips/input-chips/input-chips.component';
import { PopoverModule } from '@ui/popover/popover.module';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { FileUploadGalleryComponent } from '@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component';
import { FileUploadV2Component } from '@shared/components/wrapper/file-upload v2/file-upload-v2.component';
import { InventoryMasterSupplierManagementHttpServices } from '@shared/services/local-services/http/inventory-master-supplier-management-http.service';
import { InventoryMasterSupplierManagementWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service';
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { InventoryMasterOtherSetupWrapperService } from '@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service';
import { InventoryMasterOtherSetupHttpService } from '@shared/services/local-services/http/inventory-master-other-setup-http.service';
import { SupplierListHelper } from './supplier-list/supplier-list.helper';
import { SupplierLayoutComponent } from './supplier-layout/supplier-layout.component';
import { CompanyInfoComponent } from './create-supplier/company-info/company-info.component';
import { CompanyComponent } from './create-supplier/company/company.component';
import { InputCheckboxComponent } from '@ui/controls/input-checkbox/input-checkbox.component';
import { UpdateAtInfoV2Component } from '@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component';
import { TextBadgeComponent } from '@ui/text/text-badge/text-badge.component';
import { InputRadioComponent } from '@ui/controls/input-radio/input-radio.component';
import { ContactInfoComponent } from '../shared/contact-info/contact-info.component';
import { ContactPersonComponent } from '../shared/contact-person/contact-person.component';
import { ContactPersonListComponent } from '../shared/contact-person-list/contact-person-list.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { Addressv2Component } from '@shared/components/wrapper/addressv2/addressv2.component';
import { ViewSupplierComponent } from './view-supplier/view-supplier.component';
import { ItemPriceComponent } from '../shared/item-price/item-price.component';


@NgModule({
  declarations: [
    CreateSupplierComponent,
    SupplierListComponent,
    SupplierLayoutComponent,
    CompanyInfoComponent,
    CompanyComponent,
    ViewSupplierComponent
  ],
  providers: [
		InventoryMasterSupplierManagementHttpServices,
		InventoryMasterSupplierManagementWrapperServices,
    InventoryMasterOtherSetupWrapperService,
    InventoryMasterOtherSetupHttpService,
  ],
  imports: [
    CommonModule,
    SupplierRoutingModule,
    PageLayoutsModule,
    HeaderModule,
    BreadcrumbV2Component,
    PageModule,
    TabLinksModule,
    InnerSideMenuComponent,
    TranslocoModule,
    ErrorHandlerComponent,
    BlockInfoComponent,
    PageFiltersComponent,
    ButtonComponent,
    IconComponent,
    CardComponent,
    GenericTableModule,
    MatMenuModule,
    FiltersComboComponent,
    InputSlideToggleComponent,
    TitleCasePipe,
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
    ChipStatusComponent,
    InputCheckboxComponent,
    UpdateAtInfoV2Component,
    TextBadgeComponent,
    InputRadioComponent,
    ContactInfoComponent,
    ContactPersonComponent,
    ContactPersonListComponent,
    LoaderContentComponent,
    Addressv2Component,
    ItemPriceComponent,
]
})
export class SupplierModule { }
