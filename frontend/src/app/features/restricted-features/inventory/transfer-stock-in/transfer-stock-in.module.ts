import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { TransferStockInRoutingModule } from "./transfer-stock-in-routing.module";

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

import { InventoryMasterStockOverviewHttpServices } from "@shared/services/local-services/http/inventory-master-stock-overview-http.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";

import { TransferStockInComponent } from "./transfer-stock-in.component";
import { TransferStockInListComponent } from "./transfer-stock-in-list/transfer-stock-in-list.component";
import { TransferStockInCreateComponent } from "./transfer-stock-in-create/transfer-stock-in-create.component";
import { ChipSetComponent } from "../../../../ui/chips/chip-set/chip-set.component";
import { NotePopoverComponent } from "../../../../shared/components/feature/note-popover/note-popover.component";
import { TransferStockInViewComponent } from "./transfer-stock-in-view/transfer-stock-in-view.component";
import { TransferStockInReceiveComponent } from "./transfer-stock-in-receive/transfer-stock-in-receive.component";
import { TransferStockInRejectHistoryComponent } from "./transfer-stock-in-reject-history/transfer-stock-in-reject-history.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { TransferStockInFavoriteListComponent } from "./transfer-stock-in-favorite-list/transfer-stock-in-favorite-list.component";
import { FavoriteCreateComponent } from "./transfer-stock-in-favorite-list/favorite-create/favorite-create.component";
import { InventoryTransferStockInWrapperServices } from "@shared/services/local-services/wrapper/inventory-transfer-stock-in-wrapper.service";
import { InventoryTransferStockInHttpServices } from "@shared/services/local-services/http/inventory-transfer-stock-in-http.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryMasterInventoryItemHttpServices } from "@shared/services/local-services/http/inventory-master-inventory-item-http.service";

@NgModule({
	declarations: [
		TransferStockInComponent,
		TransferStockInListComponent,
		TransferStockInCreateComponent,
		TransferStockInViewComponent,
		TransferStockInReceiveComponent,
		TransferStockInRejectHistoryComponent,
		TransferStockInFavoriteListComponent,
		FavoriteCreateComponent
	],
	imports: [
		CommonModule,
		TransferStockInRoutingModule,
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
		DialogComponent
	],
	providers: [ 
    InventoryMasterStockOverviewWrapperServices,
    InventoryMasterStockOverviewHttpServices,
    InventoryTransferStockInWrapperServices,
    InventoryTransferStockInHttpServices,
    InventoryMasterInventoryItemWrapperServices,
    InventoryMasterInventoryItemHttpServices,
  ]
})
export class TransferStockInModule {}
