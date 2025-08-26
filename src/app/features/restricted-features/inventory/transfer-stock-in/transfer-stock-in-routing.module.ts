import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { TransferStockInComponent } from './transfer-stock-in.component';
import { TransferStockInListComponent } from './transfer-stock-in-list/transfer-stock-in-list.component';
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { InventoryTransferListTypeEnum } from "@shared/enums/inventory-master.enum";
import { TransferStockInCreateComponent } from './transfer-stock-in-create/transfer-stock-in-create.component';
import { TransferStockInViewComponent } from './transfer-stock-in-view/transfer-stock-in-view.component';
import { TransferStockInReceiveComponent } from './transfer-stock-in-receive/transfer-stock-in-receive.component';

const routes: Routes = [
  {
		path: "",
		component: TransferStockInComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_IN,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
      {
				path: "",
				redirectTo: "ongoing",
        pathMatch: "full",
			}, 
			{
				path: "ongoing",
				component: TransferStockInListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_IN,
          listingType: InventoryTransferListTypeEnum.ONGOING
				}
			},
      {
				path: "complete",
				component: TransferStockInListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_IN,
          listingType: InventoryTransferListTypeEnum.COMPLETE
				}
			}, 
      {
				path: "create",
				component: TransferStockInCreateComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_IN,
				}
			},   
      {
				path: "edit/:trStockInId",
				component: TransferStockInCreateComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_IN,
				}
			}, 
      {
				path: "view/:trStockInId",
				component: TransferStockInViewComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_IN,
				}
			}, 
      {
				path: "receive/:trStockInId",
				component: TransferStockInReceiveComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_IN,
				}
			},     
      {
				path: "**",
				redirectTo: "ongoing",
			}, 
		]
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TransferStockInRoutingModule { }
