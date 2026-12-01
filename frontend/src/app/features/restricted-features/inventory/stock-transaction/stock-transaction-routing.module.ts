import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { StockTransactionComponent } from './stock-transaction.component';
import { StockTransactionDetailComponent } from './stock-transaction-detail/stock-transaction-detail.component';

const routes: Routes = [
  {
		path: "",
		component: StockTransactionComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_STOCK_TRANSACTION,
				redirectTo: FORBIDDEN_URL
			}
		},
    children: [
			{
				path: "detail",
				component: StockTransactionDetailComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_STOCK_TRANSACTION,
				}
			},
      {
				path: "**",
				redirectTo: "detail"
			}
    ]
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StockTransactionRoutingModule { }
