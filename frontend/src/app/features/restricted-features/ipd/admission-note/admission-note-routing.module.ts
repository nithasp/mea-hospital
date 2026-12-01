import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { AdmissionNoteComponent } from "./admission-note.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

const routes: Routes = [
	{
		path: "",
		component: AdmissionNoteComponent,
    canDeactivate: [ConfirmationGuard]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class AdmissionNoteRoutingModule {}
