import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { RoleInfoComponent } from "./role-info/role-info.component";
import { RolesListComponent } from "./roles-list.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: RolesListComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_ROLE
		}
	},
	{
		path: "add",
		component: RoleInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_ROLE
		}
	},
	{
		path: ":roleId/info",
		component: RoleInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_ROLE
		}
	},
	{
		path: ":roleId/edit",
		component: RoleInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_ROLE,
			isEditMode: true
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
export class RolesRoutingModule {}
