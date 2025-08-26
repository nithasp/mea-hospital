import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { CreateVendorComponent } from "./create-vendor/create-vendor.component";
import { VendorLayoutComponent } from "./vendor-layout/vendor-layout.component";
import { VendorListComponent } from "./vendor-list/vendor-list.component";
import { ContactPersonListComponent } from "../shared/contact-person-list/contact-person-list.component";
import { ItemPriceComponent } from "../shared/item-price/item-price.component";

const routes: Routes = [
	{
		path: "",
		component: VendorLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				component: VendorListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: "create",
				component: CreateVendorComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: "view/:vendorID",
				component: CreateVendorComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: "edit/:vendorID",
				component: CreateVendorComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: "duplicate/:vendorID",
				component: CreateVendorComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: "contact-person/:vendorID",
				component: ContactPersonListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: "item-price/:vendorID",
				component: ItemPriceComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: "**",
				redirectTo: ""
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class VendorRoutingModule {}
