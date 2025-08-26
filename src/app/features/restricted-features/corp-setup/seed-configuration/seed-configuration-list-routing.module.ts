import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { SeedConfigurationDetailsComponent } from "./seed-configuration-details/seed-configuration-details.component";
import { SeedConfigurationListComponent } from "./seed-configuration-list.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: SeedConfigurationListComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].SEED_CONFIGURATION
		}
	},
	{
		path: "add",
		pathMatch: "full",
		component: SeedConfigurationDetailsComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].SEED_CONFIGURATION
		}
	},
	{
		path: ":seedConfigurationIdUlid/info",
		component: SeedConfigurationDetailsComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].SEED_CONFIGURATION
		}
	},
	{
		path: ":seedConfigurationIdUlid/edit",
		component: SeedConfigurationDetailsComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].SEED_CONFIGURATION,
			isEditMode: true
		}
	},
	{
		path: ":seedConfigurationIdUlid/view",
		component: SeedConfigurationDetailsComponent,
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].SEED_CONFIGURATION,
			isEditMode: false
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
export class SeedConfigurationListRoutingModule {}
