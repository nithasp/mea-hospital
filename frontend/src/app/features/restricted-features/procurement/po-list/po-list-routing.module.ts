import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ngxPermissionsGuard } from "ngx-permissions";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ProcurementPOListTypeEnum } from "@shared/enums/procurement.enum";

import { POListComponent } from "./po-list.component";
import { POListListingComponent } from "./po-list-listing/po-list-listing.component";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { ProcurementPoTypeEnum } from "@shared/enums/listing-tab-type.enum";

const routes: Routes = [
	{
		path: "",
		component: POListComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.procurement].PO_LIST,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "pending"
			},
			{
				path: "pending",
				component: POListListingComponent,
				data: {
					listingType: ProcurementPOListTypeEnum.PENDING
				}
			},
			{
				path: "complete",
				component: POListListingComponent,
				data: {
					listingType: ProcurementPOListTypeEnum.COMPLETE
				}
			},
			{
				path: "detail",
				loadChildren: () =>
					import("../shared/purchase-order-form/purchase-order-form.module").then(m => m.PurchaseOrderFormModule),
				data: {
					listingTileEnum: ListingTileEnum.PROCUREMENT_PO
				}
			},
			{
				path: "create",
				loadChildren: () =>
					import("../shared/purchase-order-form/purchase-order-form.module").then(m => m.PurchaseOrderFormModule),
				data: {
					listingTileEnum: ListingTileEnum.PROCUREMENT_PO,
					listingType: ProcurementPoTypeEnum.NEW
				}
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class POListRoutingModule {}
