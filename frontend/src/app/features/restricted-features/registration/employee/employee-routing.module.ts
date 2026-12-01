import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

const routes: Routes = [
	{
		path: "",
		loadComponent: () => import("./employee-layout/employee-layout.component").then(c => c.EmployeeLayoutComponent),
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "list"
			},
			{
				path: "list",
				loadComponent: () => import("./patient-list/patient-list.component").then(m => m.PatientListComponent)
			},
			{
				path: ":employeeId",
				loadComponent: () => import("./patient-detail/patient-detail.component").then(m => m.PatientDetailComponent)
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class EmployeeRoutingModule {}
