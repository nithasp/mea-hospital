import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { WorkListComponent } from "./work-list.component";

const routes: Routes = [
	{
		path: "",
		component: WorkListComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "order-list"
			},
			{
				path: "order-list",
				loadChildren: () => import("./order-list/order-list.module").then(m => m.OrderListModule),
				data: {
					preload: true
				}
			},
			{
				path: "emar",
				loadChildren: () => import("./emar/emar.module").then(m => m.EmarModule),
				data: {
					preload: true
				}
			},
			{
				path: "return-medication",
				loadChildren: () => import("./return-medication/return-medication.module").then(m => m.ReturnMedicationModule),
				data: {
					preload: true
				}
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class WorkListRoutingModule {}
