import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { UserDetailsComponent } from "./user-details/user-details.component";
import { UserOperationalAreaAccessComponent } from "./user-operational-area-access/user-operational-area-access.component";
import { UsersListComponent } from "./users-list.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: UsersListComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_USERS
		}
	},
	{
		path: "add",
		component: UserDetailsComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_USERS
		}
	},
	{
		path: ":userId/info",
		component: UserDetailsComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_USERS
		}
	},
	{
		path: ":userId/user-map-access",
		component: UserOperationalAreaAccessComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_USERS
		}
	},
	{
		path: ":userId/map-user-access",
		component: UserOperationalAreaAccessComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].APP_USERS,
			isViewMode: true
		}
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class UsersRoutingModule {}
