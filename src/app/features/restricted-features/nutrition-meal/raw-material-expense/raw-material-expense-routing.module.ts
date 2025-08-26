import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ngxPermissionsGuard } from "ngx-permissions";
import { RawMaterialExpenseListComponent } from './raw-material-expense-list/raw-material-expense-list.component';

const routes: Routes = [
  {
		path: "",
		component: RawMaterialExpenseListComponent,
		canActivate: [ngxPermissionsGuard]
	},
	{
		path: "**",
		redirectTo: ""
	}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RawMaterialExpenseRoutingModule { }
