import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.inventoryStockBalance
	},
	{
		path: SUB_MENU_ROUTES.inventoryStockBalance,
		loadChildren: () => import("./stock-balance/stock-balance.module").then(m => m.StockBalanceModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].STOCK_BALANCE,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
  {
		path: SUB_MENU_ROUTES.inventoryStockTransaction,
		loadChildren: () => import("./stock-transaction/stock-transaction.module").then(m => m.StockTransactionModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_STOCK_TRANSACTION,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.inventoryPurchaseRequest,
		loadChildren: () => import("./purchase-request/purchase-request.module").then(m => m.PurchaseRequestModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].PURCHASE_REQUEST,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.inventoryTransferStockIn,
		loadChildren: () => import("./transfer-stock-in/transfer-stock-in.module").then(m => m.TransferStockInModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_IN,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.inventoryTransferStockOut,
		loadChildren: () => import("./transfer-stock-out/transfer-stock-out.module").then(m => m.TransferStockOutModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].TRANSFER_STOCK_OUT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.inventoryWaitingReceive,
		loadChildren: () => import("./waiting-receive/waiting-receive.module").then(m => m.WaitingReceiveModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].WAITING_RECEIVE,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.inventoryAdjustStock,
		loadChildren: () => import("./adjust-stock/adjust-stock.module").then(m => m.AdjustStockModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_ADJUST_STOCK,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.inventoryManualReceive,
		loadChildren: () => import("./manual-receive/manual-receive.module").then(m => m.ManualReceiveModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_RECEIVE,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.inventoryManualDispatch,
		loadChildren: () => import("./manual-dispatch/manual-dispatch.module").then(m => m.ManualDispatchModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_DISPATCH,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
  {
		path: SUB_MENU_ROUTES.inventoryPOReceive,
		loadChildren: () => import("./purchase-order-receive/purchase-order-receive.module").then(m => m.PurchaseOrderReceiveModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_PO_RECEIVE,
				redirectTo: FORBIDDEN_URL
			}
		}
	},

	{
		path: "**",
		redirectTo: SUB_MENU_ROUTES.inventoryStockBalance
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class InventoryRoutingModule {}
