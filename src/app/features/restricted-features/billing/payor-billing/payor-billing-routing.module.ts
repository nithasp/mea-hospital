import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { ngxPermissionsGuard } from "ngx-permissions";
import { PayorBillingComponent } from "./payor-billing.component";
import { InvoiceGeneratedListComponent } from "./invoice-generated-list/invoice-generated-list.component";

const routes: Routes = [
	{
		path: "",
		component: PayorBillingComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "opd-payor"
			},
			{
				path: "opd-payor",
				loadChildren: () => import("./opd-payor/opd-payor.module").then(m => m.OpdPayorModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.billing].PAYOR_BILLING,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
			{
				path: "ipd-payor",
				loadChildren: () => import("./ipd-payor/ipd-payor.module").then(m => m.IpdPayorModule),
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.billing].PAYOR_BILLING,
						redirectTo: FORBIDDEN_URL
					}
				}
			},
      {
				path: "invoice-generate",
        component: InvoiceGeneratedListComponent,
				canActivate: [ngxPermissionsGuard],
				data: {
					permissions: {
						only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.billing].PAYOR_BILLING,
						redirectTo: FORBIDDEN_URL
					}
				}
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PayorBillingRoutingModule {}
