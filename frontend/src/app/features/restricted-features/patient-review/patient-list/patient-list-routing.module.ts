import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PatientListMainComponent } from './patient-list-main.component';

const routes: Routes = [
	{
		path: "",
		component: PatientListMainComponent,
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PatientListRoutingModule { }
