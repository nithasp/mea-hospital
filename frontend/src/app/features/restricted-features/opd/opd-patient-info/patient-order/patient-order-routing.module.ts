import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { PatientOrderComponent } from "./patient-order.component";

const routes: Routes = [
	{
		path: "",
		component: PatientOrderComponent
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PatientOrderRoutingModule {}
