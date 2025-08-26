import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { DrugInteractionCreateComponent } from "./drug-interaction-create/drug-interaction-create.component";
import { DrugInteractionListComponent } from "./drug-interaction-list/drug-interaction-list.component";

const routes: Routes = [
	{
		path: "",
		component: DrugInteractionListComponent
	},
	{
		path: ":id",
		component: DrugInteractionCreateComponent
	},
	{
		path: "create",
		component: DrugInteractionCreateComponent
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class DrugInteractionRoutingModule {}
