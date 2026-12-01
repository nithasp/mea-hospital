import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { CategoryTableFormComponent } from "../shared/category-table-form/category-table-form.component";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { OrderUnitComponent } from "./order-unit/order-unit.component";
import { CatalogServicesMasterComponent } from "./catalog-services-master.component";

const routes: Routes = [
	{
		path: "",
		component: CatalogServicesMasterComponent,
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CATALOG_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "service_category",
				component: CategoryTableFormComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "service_unit",
				component: OrderUnitComponent,
				canDeactivate: [ConfirmationGuard]
			}
		]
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
export class CatalogServicesMasterRoutingModule {}
