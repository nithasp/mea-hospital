import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { PurchaseRequestRoutingModule } from "./purchase-request-routing.module";
import { PurchaseRequestComponent } from "./purchase-request.component";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { HeaderModule } from "@layout/header/header.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { PageModule } from "@layout/page/page.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TranslocoModule } from "@jsverse/transloco";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { InventoryMasterStockOverviewHttpServices } from "@shared/services/local-services/http/inventory-master-stock-overview-http.service";
import { PurchaseRequestListComponent } from "./purchase-request-list/purchase-request-list.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ChipStatusComponent } from "../../../../ui/chips/chip-status/chip-status.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { PurchaseRequestCreateComponent } from "./purchase-request-create/purchase-request-create.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { BlockEmptyComponent } from "@ui/blocks/block-empty/block-empty.component";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryMasterInventoryItemHttpServices } from "@shared/services/local-services/http/inventory-master-inventory-item-http.service";
import { FavoriteFormComponent } from "./favorites-dialog/favorite-form/favorite-form.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { FavoritesDialogComponent } from "./favorites-dialog/favorites-dialog.component";
import { InventoryPurchaseRequestWrapperService } from "@shared/services/local-services/wrapper/inventory-purchase-request-wrapper.service";
import { InventoryPurchaseRequestHttpService } from "@shared/services/local-services/http/inventory-purchase-request-http.service";
import { PurchaseRequestViewComponent } from './purchase-request-view/purchase-request-view.component';
import { ConfirmDialogComponent } from './confirm-dialog/confirm-dialog.component';
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { VendorsListComponent } from './vendors-list/vendors-list.component';
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterOtherSetupHttpService } from "@shared/services/local-services/http/inventory-master-other-setup-http.service";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { TextTitleComponent } from "@ui/text/text-title/text-title.component";

@NgModule({
	declarations: [
		PurchaseRequestComponent,
		PurchaseRequestListComponent,
		PurchaseRequestCreateComponent,
		FavoritesDialogComponent,
		FavoriteFormComponent,
  PurchaseRequestViewComponent,
  ConfirmDialogComponent,
  VendorsListComponent
	],
	imports: [
		CommonModule,
		PurchaseRequestRoutingModule,
		PageLayoutsModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		TabLinksModule,
		TranslocoModule,
		ErrorHandlerComponent,
		BlockInfoComponent,
		FiltersComboComponent,
		PageFiltersComponent,
		ButtonComponent,
		IconComponent,
		CardComponent,
		GenericTableModule,
		SelectComponent,
		ChipStatusComponent,
		ChipSetComponent,
		NotePopoverComponent,
		LoaderContentComponent,
		InputRadioComponent,
		InputTextComponent,
		PricePipe,
		InputTextareaComponent,
		FileUploadV2Component,
		BlockEmptyComponent,
		TextInfoComponent,
		PopoverModule,
		DialogComponent,
    ChipComponent,
    BlockInfoDetailComponent,
    ProgressStatusWrapperComponent,
    TextTitleComponent,
		IsEmptyPipe
	],
	providers: [
		InventoryMasterStockOverviewWrapperServices,
		InventoryMasterStockOverviewHttpServices,
		InventoryMasterInventoryItemWrapperServices,
		InventoryMasterInventoryItemHttpServices,
    InventoryMasterOtherSetupWrapperService,
    InventoryMasterOtherSetupHttpService,
    InventoryPurchaseRequestWrapperService,
    InventoryPurchaseRequestHttpService
	]
})
export class PurchaseRequestModule {}
