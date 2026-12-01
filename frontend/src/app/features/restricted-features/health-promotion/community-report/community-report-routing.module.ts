import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { CommunityReportComponent } from "./community-report.component";
import { CommunityHealthComponent } from "./community-health/community-health.component";
import { HealthReportComponent } from "./health-report/health-report.component";
import { CommunityHealthInfoViewComponent } from "./community-health/community-health-info-view/community-health-info-view.component";
import { CommunityHealthAccessComponent } from "./community-health-access/community-health-access.component";

const routes: Routes = [
	{
		path: "",
		component: CommunityReportComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "community-health"
			},
			{
				path: "community-health",
				pathMatch: "full",
				component: CommunityHealthComponent
			},
			{
				path: "health-report",
				pathMatch: "full",
				component: HealthReportComponent
			},
      {
				path: "access",
				pathMatch: "full",
				component: CommunityHealthAccessComponent
			}
		]
	},
  {
    path: "community-health",
    children: [
			{
				path: "view/:id",
				data: {
					isViewMode: true
				},
				component: CommunityHealthInfoViewComponent
			},
    ]
  },
	{
		path: "**",
		redirectTo: "community-health"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CommunityReportRoutingModule {}
