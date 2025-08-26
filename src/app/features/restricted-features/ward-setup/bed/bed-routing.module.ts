import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { BedComponent } from "./bed.component";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { BedListComponent } from "./bed-list/bed-list.component";

const routes: Routes = [
	{
    path: "",
		component: BedComponent,
		canActivate: [ngxPermissionsGuard],
    data: {
      writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.wardSetup].WARD_SETUP_BED
    },
		children: [
			{
				path: "",
				component: BedListComponent
			},
    ]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class BedRoutingModule {}
