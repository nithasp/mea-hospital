import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PurchaseOrderReceiveRoutingModule } from './purchase-order-receive-routing.module';

import { TranslocoModule } from "@jsverse/transloco";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { PageModule } from "@layout/page/page.module";
import { HeaderModule } from "@layout/header/header.module";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { MatMenuModule } from "@angular/material/menu";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { CardComponent } from "@ui/cards/card/card.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { AddressV2FormComponent } from "@shared/components/wrapper/address-form-v2/address-form-v2.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FileUploadGalleryComponent } from "@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { NotePopoverComponent } from '@shared/components/feature/note-popover/note-popover.component';
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { CustomizeTableComponent } from '@shared/components/wrapper/customize-table/customize-table.component';
import { InputDateRangeComponent } from '@ui/controls/input-date-range/input-date-range.component';
import { TextTitleComponent } from '@ui/text/text-title/text-title.component';

import { PurchaseOrderReceiveComponent } from './purchase-order-receive.component';
import { PurchaseOrderReceiveListComponent } from './purchase-order-receive-list/purchase-order-receive-list.component';

import { InventoryMasterStockOverviewHttpServices } from "@shared/services/local-services/http/inventory-master-stock-overview-http.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { PurchaseOrderReceivePendingItemDetailsComponent } from './purchase-order-receive-pending-item-details/purchase-order-receive-pending-item-details.component';
import { PurchaseOrderReceiveArrivedItemsFormComponent } from './purchase-order-receive-arrived-items-form/purchase-order-receive-arrived-items-form.component';
import { PurchaseOrderReceiveCompleteItemDetailsComponent } from './purchase-order-receive-complete-item-details/purchase-order-receive-complete-item-details.component';
import { PurchaseOrderReceiveItemInfoComponent } from './shared/purchase-order-receive-item-info/purchase-order-receive-item-info.component';
import { PurchaseOrderReceivedItemsComponent } from './shared/purchase-order-received-items/purchase-order-received-items.component';
import { ScanPOItemDialogComponent } from './shared/scan-po-item-dialog/scan-po-item-dialog.component';
import { InventoryPoReceiveHttpServices } from '@shared/services/local-services/http/inventory-po-receive-http.service';
import { InventoryPoReceiveWrapperServices } from '@shared/services/local-services/wrapper/inventory-po-receive-wrapper.service';
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { StaffHttpService } from '@shared/services/local-services/http/staff-http.service';
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { CompanyHttpService } from '@shared/services/local-services/http/company-http.service';
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
@NgModule({
  declarations: [
    PurchaseOrderReceiveComponent,
    PurchaseOrderReceiveListComponent,
    PurchaseOrderReceivePendingItemDetailsComponent,
    PurchaseOrderReceiveArrivedItemsFormComponent,
    PurchaseOrderReceiveCompleteItemDetailsComponent,
  ],
  imports: [
    CommonModule,
    PurchaseOrderReceiveRoutingModule,
    PageLayoutsModule,
		TranslocoModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		TabLinksModule,
		SelectComponent,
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
		ChipStatusComponent,
		ChipSetComponent,
		NotePopoverComponent,
		DialogComponent,
    CustomizeTableComponent,
    InputDateRangeComponent,
    PurchaseOrderReceiveItemInfoComponent,
    PurchaseOrderReceivedItemsComponent,
    TextTitleComponent,
    ScanPOItemDialogComponent,
    IsEmptyPipe,
		PricePipe
  ],
  providers: [ 
    InventoryPoReceiveHttpServices, 
    InventoryPoReceiveWrapperServices,
    InventoryMasterStockOverviewHttpServices,
    InventoryMasterStockOverviewWrapperServices,
    StaffHttpService,
    StaffWrapperService,
    CompanyHttpService,
    CompanyWrapperService
  ]
})
export class PurchaseOrderReceiveModule { }
