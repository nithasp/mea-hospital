import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { PatientListLayoutComponent } from "./patient-list-layout/patient-list-layout.component";
import { PatientListComponent } from "./patient-list.component";

const routes: Routes = [
	{
		path: "",
		component: PatientListLayoutComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "registration"
			},
			{
				path: "registration",
				component: PatientListComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PatientListRoutingModule {}
