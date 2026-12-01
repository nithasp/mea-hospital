import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

import { ReferralListComponent } from "./referral-list/referral-list.component";
import { ReferralReportComponent } from "./referral-report/referral-report.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.patientReferralList
	},
	{
		path: SUB_MENU_ROUTES.patientReferralList,
		component: ReferralListComponent
	},
	{
		path: SUB_MENU_ROUTES.patientReferralReport,
		component: ReferralReportComponent
	},
	{
		path: "**",
		redirectTo: SUB_MENU_ROUTES.patientReferralList
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PatientReferralRoutingModule {}
