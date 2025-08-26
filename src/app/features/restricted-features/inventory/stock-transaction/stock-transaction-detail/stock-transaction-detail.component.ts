import { Component } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';

@Component({
  selector: 'app-stock-transaction-detail',
  templateUrl: './stock-transaction-detail.component.html',
  styleUrl: './stock-transaction-detail.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryStockTransaction" }]
})
export class StockTransactionDetailComponent extends BaseComponent {

  constructor(
    private breadcrumbV2: BreadcrumbV2Helper,
    private translocoService: TranslocoService,
  ) {
    super()
  }


  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setBreadcrumbV2();
    }, TABLE_LOAD_DELAY)
  }

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("stock_transaction", {}, "inventoryStockTransaction"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "inventoryStockTransaction"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockTransaction}`
				},
				{
					label: this.translocoService.selectTranslate("stock_transaction", {}, "inventoryStockTransaction"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockTransaction}`
				},
			]
		});
	}
}
