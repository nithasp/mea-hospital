import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OpdCheckupComponent } from './opd-checkup.component';

const routes: Routes = [
  {
		path: "",
		component: OpdCheckupComponent
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OpdCheckupRoutingModule { }
