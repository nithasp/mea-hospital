import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { ManualDispatchCreateEditComponent } from "./manual-dispatch-create-edit/manual-dispatch-create-edit.component";
import { ManualDispatchListComponent } from "./manual-dispatch-list/manual-dispatch-list.component";
import { ManualDispatchViewComponent } from "./manual-dispatch-view/manual-dispatch-view.component";
import { ManualDispatchComponent } from "./manual-dispatch.component";

const routes: Routes = [
	{
		path: "",
		component: ManualDispatchComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_DISPATCH,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				redirectTo: "list",
				pathMatch: "full"
			},
			{
				path: "list",
				component: ManualDispatchListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_DISPATCH
				}
			},
			{
				path: "create",
				component: ManualDispatchCreateEditComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_DISPATCH
				}
			},
			{
				path: "edit/:dispatchItemId",
				component: ManualDispatchCreateEditComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_DISPATCH
				}
			},
			{
				path: "view/:dispatchItemId",
				component: ManualDispatchViewComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_DISPATCH
				}
			},
			{
				path: "**",
				redirectTo: "list"
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ManualDispatchRoutingModule {}
