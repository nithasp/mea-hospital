import { NgModule } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';

import { StockBalanceRoutingModule } from './stock-balance-routing.module';

import { PageLayoutsModule } from "../../../../layout/page-layouts/page-layouts.module";
import { HeaderModule } from "../../../../layout/header/header.module";
import { BreadcrumbV2Component } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component";
import { PageModule } from "../../../../layout/page/page.module";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { InnerSideMenuComponent } from "@shared/components/wrapper/inner-side-menu/inner-side-menu.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { MatMenuModule } from "@angular/material/menu";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { TranslocoModule } from '@jsverse/transloco';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { InputChipsComponent } from '@ui/chips/input-chips/input-chips.component';
import { PopoverModule } from '@ui/popover/popover.module';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { UpdateAtInfoV2Component } from '@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component';

import { StockBalanceComponent } from './stock-balance.component';
import { StockBalanceListComponent } from './stock-balance-list/stock-balance-list.component';
import { StockBalanceCreateComponent } from './stock-balance-create/stock-balance-create.component';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { InventoryMasterStockOverviewHttpServices } from '@shared/services/local-services/http/inventory-master-stock-overview-http.service';
import { InventoryStockBalanceWrapperServices } from '@shared/services/local-services/wrapper/inventory-stock-balance-wrapper.service';
import { InventoryStockBalanceHttpServices } from '@shared/services/local-services/http/inventory-stock-balance-http.service';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { InventoryMasterOtherSetupWrapperService } from '@shared/services/local-services/wrapper/inventory-master-other-setup-wrapper.service';
import { InventoryMasterOtherSetupHttpService } from '@shared/services/local-services/http/inventory-master-other-setup-http.service';
import { StockBalanceViewComponent } from './stock-balance-view/stock-balance-view.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { ItemDetailViewComponent } from './stock-balance-view/item-detail-view/item-detail-view.component';
import { AccordionModule } from '@ui/accordion/accordion.module';
import { CatalogElementDetailComponent } from './shared/catalog-element-detail/catalog-element-detail.component';
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { BalanceAllStockComponent } from './stock-balance-view/balance-all-stock/balance-all-stock.component';
import { ItemMovementComponent } from './stock-balance-view/item-movement/item-movement.component';
import { InputRadioComponent } from '@ui/controls/input-radio/input-radio.component';
import { InventoryMasterInventoryItemWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-inventory-item-wrapper.service';
import { InventoryMasterInventoryItemHttpServices } from '@shared/services/local-services/http/inventory-master-inventory-item-http.service';
import { FlagComponent } from '@ui/flag/flag.component';
import { InputDateRangeComponent } from "../../../../ui/controls/input-date-range/input-date-range.component";

@NgModule({
  declarations: [
    StockBalanceComponent,
    StockBalanceListComponent,
    StockBalanceCreateComponent,
    StockBalanceViewComponent,
    ItemDetailViewComponent,
    CatalogElementDetailComponent,
    ItemMovementComponent,
    BalanceAllStockComponent
  ],
  imports: [
    CommonModule,
    StockBalanceRoutingModule,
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
    AccordionModule,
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
    InputTextComponent,
    ChipSetComponent,
    ChipStatusComponent,
    InputRadioComponent,
    LoaderContentComponent,
    UpdateAtInfoV2Component,
    FlagComponent,
    TabComponent,
    InputDateRangeComponent
],
  providers: [
    InventoryStockBalanceWrapperServices,
    InventoryStockBalanceHttpServices,
		InventoryMasterStockOverviewWrapperServices,
    InventoryMasterStockOverviewHttpServices,
    InventoryMasterOtherSetupWrapperService,
    InventoryMasterOtherSetupHttpService,
    InventoryMasterInventoryItemWrapperServices,
    InventoryMasterInventoryItemHttpServices
  ]
})
export class StockBalanceModule { }
