import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { InitialPatientAssessmentFormComponent } from "./initial-patient-assessment-form.component";

const routes: Routes = [
	{
		path: "",
		component: InitialPatientAssessmentFormComponent,
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class InitialPatientAssessmentFormRoutingModule {}
