import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { HealthTeamComponent } from "./health-team.component";
import { HealthTeamTableComponent } from "./health-team-table/health-team-table.component";
import { HealthTeamInfoComponent } from "./health-team-info/health-team-info.component";
import { HealthTeamInfoViewComponent } from "./health-team-info-view/health-team-info-view.component";

const routes: Routes = [
	{
		path: "",
		component: HealthTeamComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "table"
			},
			{
				path: "table",
				pathMatch: "full",
				component: HealthTeamTableComponent
			}
		]
	},
	{
		path: "add",
		component: HealthTeamInfoComponent
	},
	{
		path: "edit/:teamId",
		data: {
			isEdit: true
		},
		component: HealthTeamInfoComponent
	},
	{
		path: "view/:teamId",
		component: HealthTeamInfoViewComponent
	},
	{
		path: "**",
		redirectTo: "health-team"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class HealthTeamRoutingModule {}
