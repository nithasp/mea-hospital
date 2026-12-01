import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { TimeOutConfigurationComponent } from "./time-out-configuration.component";

const routes: Routes = [
	{
		path: "",
		component: TimeOutConfigurationComponent
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class TimeConfigurationRoutingModule {}
