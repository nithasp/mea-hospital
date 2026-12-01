import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StockTransactionRoutingModule } from './stock-transaction-routing.module';
import { StockTransactionComponent } from './stock-transaction.component';
import { PageLayoutsModule } from '@layout/page-layouts/page-layouts.module';
import { HeaderModule } from '@layout/header/header.module';
import { PageModule } from '@layout/page/page.module';
import { BreadcrumbV2Component } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { InventoryMasterStockOverviewWrapperServices } from '@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service';
import { InventoryMasterStockOverviewHttpServices } from '@shared/services/local-services/http/inventory-master-stock-overview-http.service';
import { TranslocoModule } from '@jsverse/transloco';
import { StockTransactionDetailComponent } from './stock-transaction-detail/stock-transaction-detail.component';


@NgModule({
  declarations: [
    StockTransactionComponent,
    StockTransactionDetailComponent
  ],
  imports: [
    CommonModule,
    StockTransactionRoutingModule,
    PageLayoutsModule,
		HeaderModule,
		BreadcrumbV2Component,
		PageModule,
		TranslocoModule,
    SelectComponent
  ],
  providers: [
    InventoryMasterStockOverviewWrapperServices,
		InventoryMasterStockOverviewHttpServices,
  ]
})
export class StockTransactionModule { }
