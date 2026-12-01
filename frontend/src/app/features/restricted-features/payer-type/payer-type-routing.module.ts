import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { EditSelfPayManagementComponent } from "./self-pay-management/edit-self-pay-management/edit-self-pay-management.component";
import { SelfPayManagementComponent } from "./self-pay-management/self-pay-management.component";
// init routing
const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: "self-pay-management"
	},
	{ path: "self-pay-management", component: SelfPayManagementComponent },
	{ path: "self-pay-management/edit", component: EditSelfPayManagementComponent },
	{
		path: "company-contract-management",
		loadChildren: () => import("./company-management/company-management.module").then(m => m.CompanyManagementModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.payerType].PAY_COMPANY_CONTRACT_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "insurance-management",
		loadChildren: () =>
			import("./insurance-management/insurance-management.module").then(m => m.InsuranceManagementModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.payerType].PAY_INSURANCE_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{
		path: "government-management",
		loadChildren: () =>
			import("./government-management/government-management.module").then(m => m.GovernmentManagementModule),
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.payerType].PAY_GOVERNMENT_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		}
	},
	{ path: "**", redirectTo: "" }
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PayerTypeRoutingModule {}
