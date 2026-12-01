import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExaminationNoteComponent } from './examination-note.component';

const routes: Routes = [
  {
		path: "",
		component: ExaminationNoteComponent
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ExaminationNoteRoutingModule { }
