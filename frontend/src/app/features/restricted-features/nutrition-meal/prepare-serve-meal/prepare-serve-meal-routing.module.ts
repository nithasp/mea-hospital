import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { SummaryPrepareServeMealComponent } from "./summary-prepare-serve-meal/summary-prepare-serve-meal.component";
import { PrepareServeMealComponent } from "./prepare-serve-meal.component";

const routes: Routes = [
	{
		path: "",
		component: PrepareServeMealComponent,
		canActivate: [ngxPermissionsGuard]
	},
	{
		path: "summary",
		component: SummaryPrepareServeMealComponent,
		canActivate: [ngxPermissionsGuard]
	},
	{
		path: "**",
		redirectTo: "prepare-serve-meal"
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PrepareServeMealRoutingModule {}
