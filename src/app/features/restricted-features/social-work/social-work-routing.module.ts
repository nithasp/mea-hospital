import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

import { AccidentReferralListComponent } from "./accident-referral-list/accident-referral-list.component";
import { SocialWorkConsultingServicesComponent } from "./social-work-consulting-services/social-work-consulting-services.component";
import { SocialWorkRegistrationComponent } from "./social-work-registration/social-work-registration.component";
import { SocialWorkReportComponent } from "./social-work-report/social-work-report.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		redirectTo: SUB_MENU_ROUTES.accidentReferralList
	},
	{
		path: SUB_MENU_ROUTES.accidentReferralList,
		component: AccidentReferralListComponent
	},
	{
		path: SUB_MENU_ROUTES.socialWorkRegistration,
		component: SocialWorkRegistrationComponent
	},
	{
		path: SUB_MENU_ROUTES.socialWorkConsultingServices,
		component: SocialWorkConsultingServicesComponent
	},
	{
		path: SUB_MENU_ROUTES.socialWorkReport,
		component: SocialWorkReportComponent
	},
	// {
	// 	path: SUB_MENU_ROUTES.socialWorkReportConsulting,
	// 	component: SocialWorkReportConsultingComponent
	// },
	{
		path: "**",
		redirectTo: SUB_MENU_ROUTES.accidentReferralList
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class SocialWorkRoutingModule {}
