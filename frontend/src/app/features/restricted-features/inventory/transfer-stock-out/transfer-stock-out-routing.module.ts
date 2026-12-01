import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ngxPermissionsGuard } from "ngx-permissions";
import { TransferStockOutListComponent } from "./transfer-stock-out-list/transfer-stock-out-list.component";
import { TransferStockOutComponent } from "./transfer-stock-out.component";
import { InventoryTransferListTypeEnum } from "@shared/enums/inventory-master.enum";
import { TransferStockOutCreateComponent } from "./transfer-stock-out-create/transfer-stock-out-create.component";
import { TransferStockOutViewComponent } from "./transfer-stock-out-view/transfer-stock-out-view.component";

const routes: Routes = [
	{
		path: "",
		component: TransferStockOutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_OUT,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				redirectTo: "ongoing",
				pathMatch: "full"
			},
			{
				path: "ongoing",
				component: TransferStockOutListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_OUT,
					listingType: InventoryTransferListTypeEnum.ONGOING
				}
			},
			{
				path: "complete",
				component: TransferStockOutListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_OUT,
					listingType: InventoryTransferListTypeEnum.COMPLETE
				}
			},
      {
				path: "view/:trStockOutId",
				component: TransferStockOutViewComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_OUT,
				}
			}, 
      {
				path: "dispatch/:trStockOutId",
				component: TransferStockOutCreateComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_OUT,
				}
			},   
			{
				path: "**",
				redirectTo: "ongoing"
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class TransferStockOutRoutingModule {}
