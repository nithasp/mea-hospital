import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreateStocksComponent } from './create-stocks/create-stocks.component';
import { StockOverviewListComponent } from './stock-overview-list/stock-overview-list.component';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { StockLayoutComponent } from './stock-layout/stock-layout.component';

const routes: Routes = [
	{
		path: "",
		component: StockLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].STOCK_OVERVIEW,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				component: StockOverviewListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].STOCK_OVERVIEW
				}
			},
      		// {
			// 	path: "list",
			// 	component: StockOverviewListComponent,
			// 	/* canDeactivate: [ConfirmationGuard] */
			// },
			{
				path: "create",
				component: CreateStocksComponent,
				/* canDeactivate: [ConfirmationGuard] */
			},
      {
				path: "view/:stockViewId",
				component: CreateStocksComponent,				
			},
			{
				path: "edit/:stockViewId",
				component: CreateStocksComponent,
			
			},
		]
	},
	{
		path: "**",
		redirectTo: ""
	}
];



@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StockOverviewRoutingModule { }
