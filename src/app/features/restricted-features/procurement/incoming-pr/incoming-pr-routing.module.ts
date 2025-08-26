import { ngxPermissionsGuard } from "ngx-permissions";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ProcurementIncomingPrListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { IncomingPrLayoutComponent } from "./incoming-pr-layout/incoming-pr-layout.component";
import { IncomingPrListComponent } from "./incoming-pr-list/incoming-pr-list.component";

const routes: Routes = [
	{
		path: "",
		component: IncomingPrLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.procurement].INCOMING_PR,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "list/pending"
			},
			{
				path: "list/pending",
				component: IncomingPrListComponent,
				data: {
					listingType: ProcurementIncomingPrListTypeEnum.PENDING,
					listingTileEnum: ListingTileEnum.PROCUREMENT_INCOMING_PRT_PENDING_LIST
				}
			},
			{
				path: "list/completed",
				component: IncomingPrListComponent,
				data: {
					listingType: ProcurementIncomingPrListTypeEnum.COMPLETED,
					listingTileEnum: ListingTileEnum.PROCUREMENT_INCOMING_PRT_COMPLETED_LIST
				}
			},
			{
				path: "create",
				loadChildren: () =>
					import("../shared/purchase-order-form/purchase-order-form.module").then(m => m.PurchaseOrderFormModule),
				data: {
					listingTileEnum: ListingTileEnum.PROCUREMENT_INCOMING_PR
				}
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class IncomingPrRoutingModule {}
