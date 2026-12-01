import { NgModule } from "@angular/core";
import { Routes, RouterModule } from "@angular/router";
import { DischargeSummaryComponent } from "./discharge-summary.component";
import { ConfirmationGuard } from "@shared/guards/confirmation.guard";

const routes: Routes = [
	{
		path: "",
		component: DischargeSummaryComponent,
    canDeactivate: [ConfirmationGuard]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class DischargeSummaryRoutingModule {}
