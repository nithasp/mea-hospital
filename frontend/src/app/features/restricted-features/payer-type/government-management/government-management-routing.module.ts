import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { FORBIDDEN_URL, MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";

import { GovernmentManagementCreateComponent } from "./government-management-create/government-management-create.component";
import { GovernmentManagementLayoutComponent } from "./government-management-layout/government-management-layout.component";
import { GovernmentManagementListComponent } from "./government-management-list/government-management-list.component";
import { GovernmentManagementPlanComponent } from "./government-management-plan/government-management-plan.component";
import { GovernmentPlanCreateComponent } from "./government-management-plan/government-plan-create/government-plan-create.component";

const routes: Routes = [
	{
		path: "",
		component: GovernmentManagementLayoutComponent,
		canActivate: [ngxPermissionsGuard],
		data: {
			permissions: {
				only: SUB_MENU_KEYS[MAIN_MENUS_KEYS.payerType].PAY_GOVERNMENT_MANAGEMENT,
				redirectTo: FORBIDDEN_URL
			}
		},
		children: [
			{ path: "", component: GovernmentManagementListComponent },
			{ path: "create", component: GovernmentManagementCreateComponent },
			{ path: ":id/:company_id/update", component: GovernmentManagementCreateComponent },
			{ path: ":id/:company_id/plan", component: GovernmentManagementPlanComponent },
			{ path: ":id/:company_id/plan/create", component: GovernmentPlanCreateComponent },
			{ path: ":id/:company_id/plan/:planId/update", component: GovernmentPlanCreateComponent },
			{ path: "duplicate-create/:id/:company_id/plan/create", component: GovernmentPlanCreateComponent }
		]
	},
	{
		path: "**",
		redirectTo: "government-management"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class GovernmentManagementRoutingModule {}
