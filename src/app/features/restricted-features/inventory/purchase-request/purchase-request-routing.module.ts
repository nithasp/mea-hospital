import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ngxPermissionsGuard } from "ngx-permissions";
import { PurchaseRequestComponent } from "./purchase-request.component";
import { PurchaseRequestListComponent } from "./purchase-request-list/purchase-request-list.component";
import { PurchaseRequestCreateComponent } from './purchase-request-create/purchase-request-create.component';
import { PurchaseRequestViewComponent } from "./purchase-request-view/purchase-request-view.component";
import { InventoryPRListTypeEnum } from "@shared/enums/inventory.enum";

const routes: Routes = [
	{
		path: "",
		component: PurchaseRequestComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].PURCHASE_REQUEST,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "pending",
				component: PurchaseRequestListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].PURCHASE_REQUEST,
          listingType: InventoryPRListTypeEnum.PENDING
				}
			},
			{
				path: "complete",
				component: PurchaseRequestListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].PURCHASE_REQUEST,
          listingType: InventoryPRListTypeEnum.COMPLETE
				}
			},
      {
				path: "create",
				component: PurchaseRequestCreateComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].PURCHASE_REQUEST
				}
			},
      {
				path: "edit/:purchaseRequestItemId",
				component: PurchaseRequestCreateComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].PURCHASE_REQUEST,
				}
			},
      {
				path: "view/:purchaseRequestItemId",
				component: PurchaseRequestViewComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].PURCHASE_REQUEST,
				}
			}, 
			{
				path: "**",
				redirectTo: "pending"
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PurchaseRequestRoutingModule {}
