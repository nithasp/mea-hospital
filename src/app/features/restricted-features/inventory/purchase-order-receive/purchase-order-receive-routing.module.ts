import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { InventoryPOReceiveListTypeEnum } from '@shared/enums/inventory.enum';

import { PurchaseOrderReceiveComponent } from './purchase-order-receive.component';
import { PurchaseOrderReceiveListComponent } from './purchase-order-receive-list/purchase-order-receive-list.component';
import { PurchaseOrderReceivePendingItemDetailsComponent } from './purchase-order-receive-pending-item-details/purchase-order-receive-pending-item-details.component';
import { PurchaseOrderReceiveArrivedItemsFormComponent } from './purchase-order-receive-arrived-items-form/purchase-order-receive-arrived-items-form.component';
import { PurchaseOrderReceiveCompleteItemDetailsComponent } from './purchase-order-receive-complete-item-details/purchase-order-receive-complete-item-details.component';

const routes: Routes = [
  {
		path: "",
		component: PurchaseOrderReceiveComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_PO_RECEIVE,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
      {
				path: "",
				redirectTo: "pending",
        pathMatch: "full",
			}, 
			{
				path: "pending",
				component: PurchaseOrderReceiveListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_PO_RECEIVE,
          listingType: InventoryPOReceiveListTypeEnum.PENDING
				}
			},
      {
				path: "pending/:poItemId/view",
				component: PurchaseOrderReceivePendingItemDetailsComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_PO_RECEIVE,
          listingType: InventoryPOReceiveListTypeEnum.PENDING
				}
			},
      {
				path: "arrive",
				component: PurchaseOrderReceiveListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_PO_RECEIVE,
          listingType: InventoryPOReceiveListTypeEnum.ARRIVE
				}
			},
      {
				path: "arrive/:poItemId/view",
				component: PurchaseOrderReceiveArrivedItemsFormComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_PO_RECEIVE,
          listingType: InventoryPOReceiveListTypeEnum.ARRIVE
				}
			},
      {
				path: "wronginv",
				component: PurchaseOrderReceiveListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_PO_RECEIVE,
          listingType: InventoryPOReceiveListTypeEnum.WRONG_INV
				}
			},
      {
				path: "complete",
				component: PurchaseOrderReceiveListComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_PO_RECEIVE,
          listingType: InventoryPOReceiveListTypeEnum.COMPLETE
				}
			},       
      {
				path: "complete/:poItemId/view",
				component: PurchaseOrderReceiveCompleteItemDetailsComponent,
        canActivate: [ngxPermissionsGuard],
				data: {
					writeAccessKey: SUB_MENU_KEYS[MAIN_MENUS_KEYS.inventory].INVENTORY_PO_RECEIVE,
          listingType: InventoryPOReceiveListTypeEnum.COMPLETE
				}
			}, 
      {
				path: "**",
				redirectTo: "pending",
			}, 
		]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PurchaseOrderReceiveRoutingModule { }
