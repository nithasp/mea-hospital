import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { DepartmentViewComponent } from "@shared/components/feature/department-view/department-view.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: DepartmentViewComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].DEPARTMENT
		}
	},
	{
		path: "**",
		redirectTo: ""
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class DepartmentViewRoutingModule {}
