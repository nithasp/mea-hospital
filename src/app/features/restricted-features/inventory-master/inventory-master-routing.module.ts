import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.inventoryMasterOtherSetup
	},
	{
		path: SUB_MENU_ROUTES.inventoryMasterOtherSetup,
		loadChildren: () => import("./other-setup/other-setup.module").then(m => m.OtherSetupModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].OTHER_STEUP,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.inventoryMasterApprovalCommittee,
		loadChildren: () => import("./approval-committee/approval-committee.module").then(m => m.ApprovalCommitteeModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].APPROVAL_COMMITTEE,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.inventoryMasterInventoryItems,
		loadChildren: () => import("./inventory-item/inventory-item.module").then(m => m.InventoryItemModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].INVENTORY_ITEMS,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
  {
		path: SUB_MENU_ROUTES.inventoryMasterSupplierManagement,
		loadChildren: () => import("./supplier-management/supplier-management.module").then(m => m.SupplierManagementModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.inventoryMasterStockOverview,
		loadChildren: () => import("./stock-overview/stock-overview.module").then(m => m.StockOverviewModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].STOCK_OVERVIEW,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "**",
		redirectTo: SUB_MENU_ROUTES.inventoryMasterOtherSetup
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class InventoryMasterRoutingModule {}
