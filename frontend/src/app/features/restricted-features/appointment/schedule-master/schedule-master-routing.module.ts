/* eslint-disable prettier/prettier */
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { EquipmentScheduleListsComponent } from "./schedule-lists/equipment-schedule-lists/equipment-schedule-lists.component";
import { ScheduleListsComponent } from "./schedule-lists/schedule-lists.component";
import { StationScheduleListsComponent } from "./schedule-lists/station-schedule-lists/station-schedule-lists.component";
import { EquipmentSchedulePlanComponent } from "./schedule-plan/equipment-schedule-plan/equipment-schedule-plan.component";
import { SchedulePlanComponent } from "./schedule-plan/schedule-plan.component";
import { StaffSchedulePlanComponent } from "./schedule-plan/staff-schedule-plan/staff-schedule-plan.component";
import { StationSchedulePlanComponent } from "./schedule-plan/station-schedule-plan/station-schedule-plan.component";
import { ScheduleMasterComponent } from "./schedule-master.component";

const routes: Routes = [
	{
		path: "",
		component: ScheduleMasterComponent,
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "lists"
			},
			{
				path: "lists",
				pathMatch: "full",
				component: ScheduleListsComponent
			},
			{
				path: "lists-station",
				pathMatch: "full",
				component: StationScheduleListsComponent
			},
			{
				path: "lists-equipment",
				pathMatch: "full",
				component: EquipmentScheduleListsComponent
			},
			{
				path: "plan",
				pathMatch: "full",
				component: SchedulePlanComponent
			},
			{
				path: "staff-plan",
				pathMatch: "full",
				component: StaffSchedulePlanComponent
			},
			{
				path: "station-plan",
				pathMatch: "full",
				component: StationSchedulePlanComponent
			},
			{
				path: "equipment-plan",
				pathMatch: "full",
				component: EquipmentSchedulePlanComponent
			},
			{
				path: "**",
				redirectTo: "lists"
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class ScheduleMasterRoutingModule {}
