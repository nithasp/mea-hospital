import { RouterModule, Routes } from "@angular/router";
import { SupplierCreateEditComponent } from "./supplier-create-edit.component";
import { NgModule } from "@angular/core";

export const routes: Routes = [
	{
		path: "",
		component: SupplierCreateEditComponent
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class SupplierCreateEditRoutingModule {}
