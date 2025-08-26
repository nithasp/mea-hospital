import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { BillingComponent } from "./billing.component";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { ngxPermissionsGuard } from "ngx-permissions";

// const routes: Routes = [{ path: '', component: BillingComponent }];

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.opdBilling
	},
	{
		path: SUB_MENU_ROUTES.opdBilling,
		loadChildren: () => import("./opd-billing/opd-billing.module").then(m => m.OpdBillingModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.billing].OPD_BILLING,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.ipdBilling,
		loadChildren: () => import("./ipd-billing/ipd-billing.module").then(m => m.IpdBillingModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.billing].IPD_BILLING,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.invoiceManagement,
		loadChildren: () => import("./invoice-management/invoice-management.module").then(m => m.InvoiceManagementModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.billing].INVOICE_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: SUB_MENU_ROUTES.payorBilling,
		loadChildren: () => import("./payor-billing/payor-billing.module").then(m => m.PayorBillingModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.billing].PAYOR_BILLING,
				redirectTo: FORBIDDEN_URL
			}
		}
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class BillingRoutingModule {}
