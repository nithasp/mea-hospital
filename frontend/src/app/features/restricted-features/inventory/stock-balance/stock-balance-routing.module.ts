import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { StockBalanceComponent } from "./stock-balance.component";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { StockBalanceListComponent } from "./stock-balance-list/stock-balance-list.component";
import { StockBalanceCreateComponent } from "./stock-balance-create/stock-balance-create.component";
import { StockBalanceViewComponent } from "./stock-balance-view/stock-balance-view.component";

import { InventoryStockListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { InventoryTypeEnum } from "@shared/enums/inventory-master.enum";

const routes: Routes = [
	{
		path: "",
		component: StockBalanceComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].STOCK_BALANCE,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
      {
				path: "",
				redirectTo: "medicine",
        pathMatch: "full",
			}, 
			{
				path: "medicine",
				component: StockBalanceListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].STOCK_BALANCE,
          listingType: InventoryTypeEnum.MEDICINE,

				}
			},
      {
				path: "supply",
				component: StockBalanceListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].STOCK_BALANCE,
          listingType: InventoryTypeEnum.SUPLLY,
				}
			},
      {
				path: "equipment-asset",
				component: StockBalanceListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].STOCK_BALANCE,
          listingType: InventoryTypeEnum.EQUIPMENT_AN_ASSET,
				}
			},
      {
				path: "service",
				component: StockBalanceListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].STOCK_BALANCE,
          listingType: InventoryTypeEnum.SERVICE,
				}
			},
      {
				path: "consumable",
				component: StockBalanceListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].STOCK_BALANCE,
          listingType: InventoryTypeEnum.CONSUMABLE,
				}
			},
      {
				path: ":inventoryType/create",
				component: StockBalanceCreateComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].STOCK_BALANCE
				}
			},
      {
				path: ":inventoryType/edit/:stockBalanceItemId",
				component: StockBalanceCreateComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].STOCK_BALANCE
				}
			},
      {
				path: ":inventoryType/view/:stockBalanceItemId",
				component: StockBalanceViewComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].STOCK_BALANCE
				}
			},
      {
				path: "**",
				redirectTo: "medicine",
			}, 
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class StockBalanceRoutingModule {}
