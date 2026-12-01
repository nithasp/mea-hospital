import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "app-users"
	},
	{
		path: "app-roles",
		loadChildren: () => import("./roles/roles.module").then(m => m.RolesModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_ROLE,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "team",
		loadChildren: () => import("./teams/teams.module").then(m => m.TeamsModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].TEAM,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "app-users",
		loadChildren: () => import("./users/users.module").then(m => m.UsersModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_USERS,
				redirectTo: FORBIDDEN_URL
			}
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
export class UserManagementSetupRoutingModule {}
