import { CommonModule, TitleCasePipe } from "@angular/common";
import { NgModule } from "@angular/core";
import { MatMenuModule } from "@angular/material/menu";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FileUploadGalleryComponent } from "@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { InventoryMasterInventoryItemHttpServices } from "@shared/services/local-services/http/inventory-master-inventory-item-http.service";
import { InventoryMasterOtherSetupHttpService } from "@shared/services/local-services/http/inventory-master-other-setup-http.service";
import { InventoryMasterStockOverviewHttpServices } from "@shared/services/local-services/http/inventory-master-stock-overview-http.service";
import { InventoryMasterInventoryItemWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service";
import { InventoryMasterOtherSetupWrapperService } from "@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { InputChipsComponent } from "@ui/chips/input-chips/input-chips.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { ProgressStatusWrapperComponent } from "../../../../shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { BlockInfoDetailComponent } from "../../../../ui/blocks/block-info-detail/block-info-detail.component";
import { TextTitleComponent } from "../../../../ui/text/text-title/text-title.component";
import { PayerTypeSharedModule } from "../../payer-type/shared/payer-type-shared.module";

import { InventoryItemBaseInfoComponent } from "./inventory-item-create-edit/inventory-item-base-info/inventory-item-base-info.component";
import { InventoryItemCreateEditComponent } from "./inventory-item-create-edit/inventory-item-create-edit.component";
import { InventoryItemErpConnectComponent } from "./inventory-item-create-edit/inventory-item-erp-connect/inventory-item-erp-connect.component";
import { InventoryItemPurchasePriceComponent } from "./inventory-item-create-edit/inventory-item-purchase-price/inventory-item-purchase-price.component";
import { PurchaseHistoryLogPricesComponent } from "./inventory-item-create-edit/inventory-item-purchase-price/purchase-history-log-prices/purchase-history-log-prices.component";
import { InventoryItemStatusComponent } from "./inventory-item-create-edit/inventory-item-status/inventory-item-status.component";
import { InventoryItemListComponent } from "./inventory-item-list/inventory-item-list.component";
import { InventoryItemListHelper } from "./inventory-item-list/inventory-item-list.helper";
import { InventoryItemComponent } from "./inventory-item.component";
import { InventoryItemRoutingModule } from "./inventory-item-routing.module";
import { InventoryItemHistoryComponent } from "./inventory-item-history/inventory-item-history.component";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { PurchaseHistoryComponent } from "./inventory-item-history/purchase-history/purchase-history.component";
import { InputDateRangeComponent } from "@ui/controls/input-date-range/input-date-range.component";
import { PricePipe } from "@shared/pipes/format-price.pipe";
import { DispenseHistoryComponent } from "./inventory-item-history/dispense-history/dispense-history.component";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { StaffHttpService } from "@shared/services/local-services/http/staff-http.service";

@NgModule({
	declarations: [
		InventoryItemComponent,
		InventoryItemListComponent,
		InventoryItemCreateEditComponent,
		InventoryItemBaseInfoComponent,
		InventoryItemStatusComponent,
		InventoryItemErpConnectComponent,
		InventoryItemPurchasePriceComponent,
		InventoryItemHistoryComponent,
		PurchaseHistoryComponent,
		DispenseHistoryComponent
	],
	imports: [
		CommonModule,
		InventoryItemRoutingModule,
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
		CardComponent,
		SelectComponent,
		TextInfoComponent,
		InputChipsComponent,
		PopoverModule,
		CardInnerComponent,
		InputDateComponent,
		InputTextareaComponent,
		PayerTypeSharedModule,
		InputTextareaComponent,
		InputTextComponent,
		TabComponent,
		InputDateRangeComponent,
		FileUploadGalleryComponent,
		FileUploadV2Component,
		UpdateAtInfoV2Component,
		FormatDateTimePipe,
		PurchaseHistoryLogPricesComponent,
		BlockInfoDetailComponent,
		ProgressStatusWrapperComponent,
		TextTitleComponent,
		PricePipe
	],
	providers: [
		InventoryItemListHelper,
		InventoryMasterInventoryItemHttpServices,
		InventoryMasterInventoryItemWrapperServices,
		InventoryMasterOtherSetupWrapperService,
		InventoryMasterOtherSetupHttpService,
		InventoryMasterStockOverviewWrapperServices,
		InventoryMasterStockOverviewHttpServices,
    OpdWrapperService,
    OpdHttpService,
    StaffWrapperService,
    StaffHttpService,
		PricePipe,
		{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterInventoryItem" },
	]
})
export class InventoryItemModule {}
