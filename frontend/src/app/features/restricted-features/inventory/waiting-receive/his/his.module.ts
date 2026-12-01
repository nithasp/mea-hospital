import { NgModule } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';

import { HisRoutingModule } from './his-routing.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatMenuModule } from '@angular/material/menu';
import { TranslocoModule } from '@jsverse/transloco';
import { HeaderModule } from '@layout/header/header.module';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { PageModule } from '@layout/page/page.module';
import { AddressV2FormComponent } from '@shared/components/wrapper/address-form-v2/address-form-v2.component';
import { Addressv2Component } from '@shared/components/wrapper/addressv2/addressv2.component';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { FileUploadV2Component } from '@shared/components/wrapper/file-upload v2/file-upload-v2.component';
import { FileUploadGalleryComponent } from '@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';
import { InnerSideMenuComponent } from '@shared/components/wrapper/inner-side-menu/inner-side-menu.component';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { UpdateAtInfoV2Component } from '@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component';
import { FormatDateTimePipe } from '@shared/pipes/format-date-time.pipe';
import { CardComponent } from '@ui/cards/card/card.component';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { ButtonComponent } from '@ui/button/button.component';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { ChipComponent } from '@ui/chips/chip/chip.component';
import { InputChipsComponent } from '@ui/chips/input-chips/input-chips.component';
import { InputCheckboxComponent } from '@ui/controls/input-checkbox/input-checkbox.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputRadioComponent } from '@ui/controls/input-radio/input-radio.component';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { IconComponent } from '@ui/icon/icon.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { PopoverModule } from '@ui/popover/popover.module';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { TextBadgeComponent } from '@ui/text/text-badge/text-badge.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';

import { WaitingReceiveListComponent } from './waiting-receive-list/waiting-receive-list.component';
import { WaitingReceiveViewComponent } from './waiting-receive-view/waiting-receive-view.component';
import { WaitingReceiveReceiveComponent } from './waiting-receive-receive/waiting-receive-receive.component';
import { HisLayoutComponent } from './his-layout/his-layout.component';
import { InventoryMasterStockOverviewHttpServices } from '@shared/services/local-services/http/inventory-master-stock-overview-http.service';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { InventoryWaitingReceiveHttpServices } from '@shared/services/local-services/http/inventory-waiting-receive-http.service';
import { InventoryWaitingReceiveWrapperServices } from '@shared/services/local-services/wrapper/inventory-waiting-receive.wrapper.service';
import { InventoryHeaderStockStateService } from '@shared/services/local-services/state/inventory-header-stock-state.service';
import { InventoryManualWrapperServices } from '@shared/services/local-services/wrapper/inventory-manual.wrapper.service';
import { InventoryManualeHttpServices } from '@shared/services/local-services/http/inventory-manual-http.service';
import { WaitingReceiveViewDetailsComponent } from './shared/waiting-receive-view-details/waiting-receive-view-details.component';
import { WaitingReceiveReceivedItemsComponent } from './shared/waiting-receive-received-items/waiting-receive-received-items.component';
@NgModule({
  declarations: [
    WaitingReceiveListComponent,
    WaitingReceiveViewComponent,
    WaitingReceiveReceiveComponent,
    HisLayoutComponent
  ],
  providers: [
    InventoryMasterStockOverviewWrapperServices,
    InventoryMasterStockOverviewHttpServices,
    InventoryWaitingReceiveHttpServices,
    InventoryWaitingReceiveWrapperServices,
    InventoryHeaderStockStateService,
    InventoryManualWrapperServices,
		InventoryManualeHttpServices,
  ],
  imports: [
    CommonModule,
    HisRoutingModule,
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
		InputRadioComponent,
		TextBadgeComponent,
		FormsModule,
		ReactiveFormsModule,
		AddressV2FormComponent,
		InputCheckboxComponent,
		UpdateAtInfoV2Component,
		ChipStatusComponent,
		Addressv2Component,
		FormatDateTimePipe,
		LoaderContentComponent,
    TabComponent,
    WaitingReceiveViewDetailsComponent,
    WaitingReceiveReceivedItemsComponent
  ]
})
export class HisModule { }
