import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { ngxPermissionsGuard } from 'ngx-permissions';

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "his"
	},
	{
		path: "his",
		loadChildren: () => import("./his/his.module").then(m => m.HisModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].WAITING_RECEIVE
		}
	},
	{
		path: "**",
		redirectTo: "his"
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WaitingReceiveRoutingModule { }
