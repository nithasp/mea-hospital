import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { HealthMissionInfoComponent } from "./health-mission-info/health-mission-info.component";
import { HealthMissionInfoViewComponent } from "./health-mission-info-view/health-mission-info-view.component";
import { HealthMissionListComponent } from "./health-mission-list/health-mission-list.component";
import { HealthSeasonInfoComponent } from "./health-season-info/health-season-info.component";
import { HealthSeasonListComponent } from "./health-season-list/health-season-list.component";
import { CompetitionsListComponent } from "./competitions-list.component";

const routes: Routes = [
	{
		path: "",
		component: CompetitionsListComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "health-season"
			},
			{
				path: "health-season",
				pathMatch: "full",
				component: HealthSeasonListComponent
			},
			{
				path: "health-mission",
				pathMatch: "full",
				component: HealthMissionListComponent
			}
		]
	},
	{
		path: "health-season-info",
		children: [
			{ path: "add", component: HealthSeasonInfoComponent },
			{
				path: "edit/:seasonId",
				component: HealthSeasonInfoComponent,
				data: {
					isEditMode: true
				}
			},
			{
				path: "view/:seasonId",
				data: {
					isViewMode: true
				},
				component: HealthSeasonInfoComponent
			}
		]
	},
	{
		path: "health-mission-info",
		children: [
			{ path: "add", component: HealthMissionInfoComponent },
			{
				path: "edit/:missionId",
				data: {
					isEditMode: true
				},
				component: HealthMissionInfoComponent
			},
			{
				path: "view/:missionId",
				data: {
					isViewMode: true
				},
				component: HealthMissionInfoViewComponent
			}
		]
	},
	{
		path: "**",
		redirectTo: "health-season"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class CompetitionsListRoutingModule {}
