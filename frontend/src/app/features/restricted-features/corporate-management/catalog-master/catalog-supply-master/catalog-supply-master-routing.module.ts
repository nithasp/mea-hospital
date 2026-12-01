import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

import { CategoryTableFormComponent } from "../shared/category-table-form/category-table-form.component";

import { SupplyUnitComponent } from "./supply-unit/supply-unit.component";
import { CatalogSupplyMasterComponent } from "./catalog-supply-master.component";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		component: CatalogSupplyMasterComponent,
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CATALOG_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "supply_category",
				component: CategoryTableFormComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "supply_unit",
				component: SupplyUnitComponent,
				canDeactivate: [ConfirmationGuard]
			}
		]
	},
	{
		path: "",
		pathMatch: "full",
		redirectTo: "category"
	},
	{
		path: "**",
		redirectTo: "corporate-management/catalog"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CatalogSupplyMasterRoutingModule {}
