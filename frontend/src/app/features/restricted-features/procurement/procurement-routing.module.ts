import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.procurementIncomingPR
	},
	{
		path: SUB_MENU_ROUTES.procurementIncomingPR,
		loadChildren: () => import("./incoming-pr/incoming-pr.module").then(m => m.IncomingPrModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.procurement].INCOMING_PR,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
  {
		path: SUB_MENU_ROUTES.procurementPOList,
		loadChildren: () => import("./po-list/po-list.module").then(m => m.POListModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.procurement].PO_LIST,
				redirectTo: FORBIDDEN_URL
			}
		}
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ProcurementRoutingModule {}
