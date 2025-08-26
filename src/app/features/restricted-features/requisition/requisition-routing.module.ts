import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

import { RequisitionListComponent } from "./requisition-list/requisition-list.component";
import { RequisitionReportComponent } from "./requisition-report/requisition-report.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.requisitionList
	},
	{
		path: SUB_MENU_ROUTES.requisitionList,
		component: RequisitionListComponent
	},
	{
		path: SUB_MENU_ROUTES.requisitionReport,
		component: RequisitionReportComponent
	},
	// {
	// 	path: SUB_MENU_ROUTES.requisitionSummaryReport,
	// 	component: RequisitionSummaryReportComponent
	// },
	{
		path: "**",
		redirectTo: SUB_MENU_ROUTES.requisitionList
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class RequisitionRoutingModule {}
