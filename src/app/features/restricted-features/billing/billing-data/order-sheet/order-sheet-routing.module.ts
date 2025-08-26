import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { OrderSheetLayoutComponent } from "./order-sheet-layout/order-sheet-layout.component";

const routes: Routes = [
	{
		path: "",
		component: OrderSheetLayoutComponent,
		children: [
			{
				path: "",
				loadChildren: () => import("../../../ipd/order-sheet/order-sheet.module").then(m => m.OrderSheetModule),
				data: {
					source_module: "procedure-service",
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
export class OrderSheetRoutingModule {}
