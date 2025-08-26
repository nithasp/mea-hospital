import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { CatalogRadiologyMasterComponent } from "./catalog-radiology-master.component";
import { ngxPermissionsGuard } from "ngx-permissions";
import { ModalityTypeComponent } from "./modality-type/modality-type.component";
import { CategoryTableFormComponent } from "../shared/category-table-form/category-table-form.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { OrderUnitComponent } from "./order-unit/order-unit.component";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		component: CatalogRadiologyMasterComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CATALOG_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "modality",
				component: ModalityTypeComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "category",
				component: CategoryTableFormComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "unit",
				component: OrderUnitComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "**",
				redirectTo: "modality"
			},
			{
				path: "",
				pathMatch: "full",
				redirectTo: "modality"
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
	exports: [RouterModule],
	providers: [ConfirmationGuard]
})
export class CatalogRadiologyMasterRoutingModule {}
