import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { CatalogLabMasterComponent } from "./catalog-lab-master.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";
import { LabClassComponent } from "./lab-class/lab-class.component";
import { SpecimenComponent } from "./specimen/specimen.component";
import { CategoryTableFormComponent } from "../shared/category-table-form/category-table-form.component";
import { OrderResultUnitComponent } from "./order-result-unit/order-result-unit.component";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		component: CatalogLabMasterComponent,
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CATALOG_MASTER,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "lab_class",
				component: LabClassComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "specimen",
				component: SpecimenComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "category",
				component: CategoryTableFormComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "unit",
				component: OrderResultUnitComponent,
				canDeactivate: [ConfirmationGuard]
			},
			{
				path: "**",
				redirectTo: "lab_class"
			},
			{
				path: "",
				pathMatch: "full",
				redirectTo: "lab_class"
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
export class CatalogLabMasterRoutingModule {}
