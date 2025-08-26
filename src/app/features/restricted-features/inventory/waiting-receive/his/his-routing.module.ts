import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { ngxPermissionsGuard } from 'ngx-permissions';
import { WaitingReceiveListComponent } from './waiting-receive-list/waiting-receive-list.component';
import { WaitingReceiveViewComponent } from './waiting-receive-view/waiting-receive-view.component';
import { WaitingReceiveReceiveComponent } from './waiting-receive-receive/waiting-receive-receive.component';
import { HisLayoutComponent } from './his-layout/his-layout.component';

const routes: Routes = [
	{
		path: "",
		component: HisLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].WAITING_RECEIVE,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				component: WaitingReceiveListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].WAITING_RECEIVE
				}
			},
			{
        path: "view/:wrItemId",
				component: WaitingReceiveViewComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].WAITING_RECEIVE
				}
			},
      {
        path: "receive/:wrItemId",
				component:WaitingReceiveReceiveComponent ,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].WAITING_RECEIVE
				}
			},
			{
				path: "**",
				redirectTo: ""
			}
		]
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HisRoutingModule { }
