import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { InventoryItemCreateEditComponent } from "./inventory-item-create-edit/inventory-item-create-edit.component";
import { InventoryItemListComponent } from "./inventory-item-list/inventory-item-list.component";
import { InventoryItemComponent } from "./inventory-item.component";
import { InventoryItemHistoryComponent } from "./inventory-item-history/inventory-item-history.component";

const routes: Routes = [
	{
		path: "",
		component: InventoryItemComponent,
		children: [
			{
				path: "list/all",
				component: InventoryItemListComponent
			},
			{
				path: "list/medicine",
				component: InventoryItemListComponent
			},
			{
				path: "list/supply",
				component: InventoryItemListComponent
			},
			{
				path: "list/equipment_asset",
				component: InventoryItemListComponent
			},
			{
				path: "list/services",
				component: InventoryItemListComponent
			},
			{
				path: "list/consumable",
				component: InventoryItemListComponent
			},
			{
				path: "create/:inventoryType/item",
				component: InventoryItemCreateEditComponent
			},
			{
				path: "edit/:inventoryType/item/:id",
				component: InventoryItemCreateEditComponent,
				data: {
					isEdit: true
				}
			},
			{
				path: "view/:inventoryType/item/:id",
				component: InventoryItemCreateEditComponent,
				data: {
					isView: true
				}
			},
			{
				path: ":inventoryType/supplier/create",
				loadChildren: () =>
					import("./supplier-create-edit/supplier-create-edit.module").then(m => m.SupplierCreateEditModule),
				data: {
					preload: true
				}
			},
			{
				path: ":inventoryType/supplier/edit/:id",
				loadChildren: () =>
					import("./supplier-create-edit/supplier-create-edit.module").then(m => m.SupplierCreateEditModule),
				data: {
					preload: true,
					isEdit: true
				}
			},
			{
				path: ":inventoryType/supplier/view/:id",
				loadChildren: () =>
					import("./supplier-create-edit/supplier-create-edit.module").then(m => m.SupplierCreateEditModule),
				data: {
					preload: true,
					isView: true
				}
			},
      {
				path: ":inventoryType/history/:id",
				component: InventoryItemHistoryComponent,
        data: {
          isView: true
        }
			},
			{
				path: "**",
				redirectTo: "list/medicine"
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class InventoryItemRoutingModule {}
