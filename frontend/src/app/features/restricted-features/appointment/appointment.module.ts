/* eslint-disable prettier/prettier */
import { CommonModule } from "@angular/common";
import { HttpClientModule } from "@angular/common/http";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";

import { SharedScheduleMasterModule } from "./shared/shared-schedule-master.module";
import { AppointmentRoutingModule } from "./appointment-routing.module";

@NgModule({
	declarations: [],
	imports: [
		CommonModule,
		AppointmentRoutingModule,
		SharedScheduleMasterModule,
		FormsModule,
		ReactiveFormsModule,
		HttpClientModule
	]
})
export class AppointmentModule {}
