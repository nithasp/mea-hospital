/* eslint-disable prettier/prettier */
import { Component } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-schedule-master",
	templateUrl: "./schedule-master.component.html",
	styleUrls: ["./schedule-master.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointment" }]
})
export class ScheduleMasterComponent {}
