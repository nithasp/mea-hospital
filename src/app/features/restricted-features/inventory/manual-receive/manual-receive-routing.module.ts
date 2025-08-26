import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { ManualReceiveCreateEditComponent } from "./manual-receive-create-edit/manual-receive-create-edit.component";
import { ManualReceiveListComponent } from "./manual-receive-list/manual-receive-list.component";
import { ManualReceiveViewComponent } from "./manual-receive-view/manual-receive-view.component";
import { ManualReceiveComponent } from "./manual-receive.component";

const routes: Routes = [
	{
		path: "",
		component: ManualReceiveComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_RECEIVE,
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
				component: ManualReceiveListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_RECEIVE
				}
			},
			{
				path: "create",
				component: ManualReceiveCreateEditComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_RECEIVE
				}
			},
			{
				path: "edit/:receiveItemId",
				component: ManualReceiveCreateEditComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_RECEIVE
				}
			},
			{
				path: "view/:receiveItemId",
				component: ManualReceiveViewComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_MANUAL_RECEIVE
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
export class ManualReceiveRoutingModule {}
