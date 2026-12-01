import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { PatientBillingCreateComponent } from "./patient-billing-create/patient-billing-create.component";
import { PatientBillingListComponent } from "./patient-billing-list/patient-billing-list.component";

const routes: Routes = [
	{
		path: "",
		component: PatientBillingListComponent
	},
	{
		path: "create",
		component: PatientBillingCreateComponent
	},
	{
		path: "update/:id",
		component: PatientBillingCreateComponent
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PatientBillingCodeRoutingModule {}
