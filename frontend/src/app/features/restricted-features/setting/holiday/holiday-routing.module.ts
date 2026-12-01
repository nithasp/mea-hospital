import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { HolidayComponent } from "./holiday.component";
import { HolidayListComponent } from "./holiday-list/holiday-list.component";

const routes: Routes = [
	{
		path: "",
		component: HolidayComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: ""
			},
			{
				path: "",
				component: HolidayListComponent
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class HolidayRoutingModule {}
