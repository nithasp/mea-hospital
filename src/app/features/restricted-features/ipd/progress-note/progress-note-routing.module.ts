import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { ProgressNoteComponent } from "./progress-note.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

const routes: Routes = [
	{
		path: "",
		component: ProgressNoteComponent,
		canDeactivate: [ConfirmationGuard]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class IpdPatientDataRoutingModule {}
