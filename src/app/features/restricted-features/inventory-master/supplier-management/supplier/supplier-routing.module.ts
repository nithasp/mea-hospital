import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SupplierListComponent } from "./supplier-list/supplier-list.component";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { CreateSupplierComponent } from "./create-supplier/create-supplier.component";
import { SupplierLayoutComponent } from "./supplier-layout/supplier-layout.component";
import { ContactPersonListComponent } from "../shared/contact-person-list/contact-person-list.component";
import { ViewSupplierComponent } from "./view-supplier/view-supplier.component";
import { ItemPriceComponent } from "../shared/item-price/item-price.component";

const routes: Routes = [
	{
		path: "",
		component: SupplierLayoutComponent,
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
				redirectTo: "principal",
				pathMatch: "full"
			},
			{
				path: "principal",
				component: SupplierListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: "manufacturer",
				component: SupplierListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: "principal-manufacturer",
				component: SupplierListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: ":supplierType/create",
				component: CreateSupplierComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: ":supplierType/edit/:supplierID",
				component: CreateSupplierComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
      {
				path: ":supplierType/duplicate/:supplierID",
				component: CreateSupplierComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
      {
				path: ":supplierType/view/:supplierID",
				component: ViewSupplierComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
			{
				path: ":supplierType/contact-person/:supplierID",
				component: ContactPersonListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
      {
				path: ":supplierType/item-price/:supplierID",
				component: ItemPriceComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventoryMaster].SUPPLIER_MANAGEMENT
				}
			},
		]
	},
  {
    path: "**",
    redirectTo: "principal"
  }
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class SupplierRoutingModule {}
