import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { InsuranceManagementCreateComponent } from "./insurance-management-create/insurance-management-create.component";
import { InsuranceManagementLayoutComponent } from "./insurance-management-layout/insurance-management-layout.component";
import { InsuranceManagementListComponent } from "./insurance-management-list/insurance-management-list.component";
import { InsuranceManagementPlanCreateComponent } from "./insurance-management-plan-create/insurance-management-plan-create.component";
import { InsuranceManagementPlanListComponent } from "./insurance-management-plan-list/insurance-management-plan-list.component";

const routes: Routes = [
	{
		path: "",
		component: InsuranceManagementLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.payerType].PAY_INSURANCE_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{ path: "", component: InsuranceManagementListComponent },
			{ path: "create", component: InsuranceManagementCreateComponent },
			{ path: ":id/:company_id/update", component: InsuranceManagementCreateComponent },
			{ path: ":id/:company_id/plan", component: InsuranceManagementPlanListComponent },
			{ path: ":id/:company_id/plan/create", component: InsuranceManagementPlanCreateComponent },
			{ path: ":id/:company_id/plan/:planId/update", component: InsuranceManagementPlanCreateComponent },
			{ path: "duplicate-create/:id/:company_id/plan/create", component: InsuranceManagementPlanCreateComponent }
		]
	},
	{
		path: "**",
		redirectTo: "insurance-management"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class InsuranceManagementRoutingModule {}
