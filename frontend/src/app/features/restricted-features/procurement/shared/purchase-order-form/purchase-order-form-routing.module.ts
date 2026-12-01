import { ngxPermissionsGuard } from "ngx-permissions";

import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { PurchaseOrderFormComponent } from "./purchase-order-form.component";

const routes: Routes = [
	{
		path: "",
		component: PurchaseOrderFormComponent
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class PurchaseOrderFormRoutingModule {}
