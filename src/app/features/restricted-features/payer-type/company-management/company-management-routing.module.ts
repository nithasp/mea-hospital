import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { CompanyManagementCreateComponent } from "./company-management-create/company-management-create.component";
import { CompanyManagementLayoutComponent } from "./company-management-layout/company-management-layout.component";
import { CompanyManagementListComponent } from "./company-management-list/company-management-list.component";
import { CompanyManagementPlanCreateComponent } from "./company-management-plan-create/company-management-plan-create.component";
import { CompanyManagementPlanListComponent } from "./company-management-plan-list/company-management-plan-list.component";

const routes: Routes = [
	{
		path: "",
		component: CompanyManagementLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.payerType].PAY_COMPANY_CONTRACT_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{ path: "", component: CompanyManagementListComponent },
			{ path: "create", component: CompanyManagementCreateComponent },
			{ path: ":id/:company_id/update", component: CompanyManagementCreateComponent },
			{ path: ":id/:company_id/plan", component: CompanyManagementPlanListComponent },
			{ path: ":id/:company_id/plan/create", component: CompanyManagementPlanCreateComponent },
			{ path: ":id/:company_id/plan/:planId/update", component: CompanyManagementPlanCreateComponent },
			{ path: "duplicate-create/:id/:company_id/plan/create", component: CompanyManagementPlanCreateComponent }
		]
	},
	{
		path: "**",
		redirectTo: "company-contract-management"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CompanyManagementRoutingModule {}
