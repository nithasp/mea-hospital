import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { HealthcareCenterDashboardComponent } from "./healthcare-center-dashboard.component";
import { DashboardComponent } from "./dashboard/dashboard.component";

const routes: Routes = [
	{
		path: "",
		component: HealthcareCenterDashboardComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "dashboard"
			},
			{
				path: "dashboard",
				pathMatch: "full",
				component: DashboardComponent
			},
		]
  },
	{
		path: "**",
		redirectTo: "healthcare-center-dashboard"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class HealthcareCenterDashboardRoutingModule {}
