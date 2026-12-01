import { TeamInfoComponent } from "src/app/features/restricted-features/user-management-setup/teams/team-info/team-info.component";
import { TeamsListComponent } from "src/app/features/restricted-features/user-management-setup/teams/teams-list.component";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: TeamsListComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].TEAM
		}
	},
	{
		path: "add",
		component: TeamInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].TEAM
		}
	},
	{
		path: ":teamId/edit",
		component: TeamInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].TEAM,
			isEditMode: true
		}
	},
	{
		path: ":teamId/view",
		component: TeamInfoComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.userManagement].TEAM,
			isEditMode: false
		}
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class TeamsRoutingModule {}
