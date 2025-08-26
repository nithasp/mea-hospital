import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-patient-list-layout",
	templateUrl: "./patient-list-layout.component.html",
	styleUrl: "./patient-list-layout.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "checkUpPatientList" }]
})
export class PatientListLayoutComponent {
	public toggleListUrl = [
		"/check-up/patient-list/prepared-checklist",
		"/check-up/patient-list/pending",
		"/check-up/patient-list/in-progress",
		"/check-up/patient-list/waiting-complete",
		"/check-up/patient-list/completed"
	];

	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "prepared_checklist",
			icon: "verify",
			path: "/check-up/patient-list/prepared-checklist"
		},
		{
			tabName: "pending",
			icon: "pending",
			path: "/check-up/patient-list/pending"
		},
		{
			tabName: "in_progress",
			icon: "all-patient",
			path: "/check-up/patient-list/in-progress"
		},
		{
			tabName: "waiting_complete",
			icon: "stop-watch",
			path: "/check-up/patient-list/waiting-complete"
		},
		{
			tabName: "completed",
			icon: "completed-queue",
			path: "/check-up/patient-list/completed"
		}
	];

	constructor(public router: Router) {}
}
