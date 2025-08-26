import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { ConfigMonitorComponent } from "../config-monitor/config-monitor.component";
import { QueueSystemComponent } from "./queue-system.component";

const routes: Routes = [
	{
		path: "",
		pathMatch: "full",
		component: QueueSystemComponent
	},
	{
		path: ":idMonitor/edit",
		component: ConfigMonitorComponent
	},
	{
		path: "add",
		component: ConfigMonitorComponent
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class QueueSystemRoutingModule {}
