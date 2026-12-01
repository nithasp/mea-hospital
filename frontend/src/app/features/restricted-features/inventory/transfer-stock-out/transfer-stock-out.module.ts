import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { TransferStockOutRoutingModule } from './transfer-stock-out-routing.module';
import { TransferStockOutListComponent } from './transfer-stock-out-list/transfer-stock-out-list.component';
import { TransferStockOutComponent } from './transfer-stock-out.component';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { HeaderModule } from '@layout/header/header.module';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { PageModule } from '@layout/page/page.module';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { TabLinksModule } from '@ui/tabs/tab-links/tab-links.module';
import { SelectComponent } from '@ui/controls/select/select.component';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { InventoryMasterStockOverviewHttpServices } from '@shared/services/local-services/http/inventory-master-stock-overview-http.service';
import { ErrorHandlerComponent } from '@shared/components/wrapper/error-handler/error-handler.component';
import { BlockInfoComponent } from '@ui/blocks/block-info/block-info.component';
import { CardComponent } from '@ui/cards/card/card.component';
import { FiltersComboComponent } from '@shared/components/wrapper/filters-combo/filters-combo.component';
import { PageFiltersComponent } from '@shared/components/wrapper/page-filters/page-filters.component';
import { GenericTableModule } from '@ui/tables/generic-table/generic-table.module';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { ChipComponent } from '@ui/chips/chip/chip.component';
import { ChipStatusComponent } from '@ui/chips/chip-status/chip-status.component';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { MatMenuModule } from '@angular/material/menu';
import { PopoverModule } from '@ui/popover/popover.module';
import { TransferStockOutCreateComponent } from './transfer-stock-out-create/transfer-stock-out-create.component';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { InputRadioComponent } from '@ui/controls/input-radio/input-radio.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
import { TransferStockOutViewComponent } from './transfer-stock-out-view/transfer-stock-out-view.component';
import { InventoryTransferStockOutWrapperServices } from '@shared/services/local-services/wrapper/inventory-transfer-stock-out-wrapper.service';
import { InventoryTransferStockOutHttpServices } from '@shared/services/local-services/http/inventory-transfer-stock-out-http.service';
import { TransferStockOutRejectHistoryComponent } from './transfer-stock-out-reject-history/transfer-stock-out-reject-history.component';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { AccordionModule } from '@ui/accordion/accordion.module';
import { BlockEmptyComponent } from '@ui/blocks/block-empty/block-empty.component';
import { NotePopoverComponent } from '@shared/components/feature/note-popover/note-popover.component';


@NgModule({
  declarations: [
    TransferStockOutComponent,
    TransferStockOutListComponent,
    TransferStockOutCreateComponent,
    TransferStockOutViewComponent,
    TransferStockOutRejectHistoryComponent
  ],
  imports: [
    CommonModule,
    TransferStockOutRoutingModule,
    PageLayoutsModule,
    HeaderModule,
    BreadcrumbV2Component,
    PageModule,
    TabLinksModule,
    TranslocoModule,
    SelectComponent,
    ErrorHandlerComponent,
    CardComponent,
    BlockInfoComponent,
    FiltersComboComponent,
    PageFiltersComponent,
    GenericTableModule,
    ButtonComponent,
    IconComponent,
    ChipComponent,
    ChipSetComponent,
    ChipStatusComponent,
    MatMenuModule,
    PopoverModule,
    TextInfoComponent,
    LoaderContentComponent,
    InputRadioComponent,
    InputTextComponent,
    InputTextareaComponent,
    IsEmptyPipe,
    DrawerComponent,
    AccordionModule,
    BlockEmptyComponent,
    NotePopoverComponent,
    PopoverModule
  ],
  providers: [
    { provide: TRANSLOCO_SCOPE, useValue: "inventoryTransferStockOut" },
    InventoryMasterStockOverviewWrapperServices,
    InventoryMasterStockOverviewHttpServices,
    InventoryTransferStockOutWrapperServices,
    InventoryTransferStockOutHttpServices,
  ]
})
export class TransferStockOutModule { }
