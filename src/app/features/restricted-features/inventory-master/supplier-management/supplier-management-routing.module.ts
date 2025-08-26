import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "vendor"
	},
	{
		path: "vendor",
		loadChildren: () => import("./vendor/vendor.module").then(m => m.VendorModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
		}
	},
	{
		path: "supplier",
		loadChildren: () => import("./supplier/supplier.module").then(m => m.SupplierModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
		}
	},
	{
		path: "**",
		redirectTo: "vendor"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class SupplierManagementRoutingModule {}
