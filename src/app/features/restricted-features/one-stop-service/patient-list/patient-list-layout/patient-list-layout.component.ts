import { ChangeDetectionStrategy, Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
	selector: "app-patient-list-layout",
	templateUrl: "./patient-list-layout.component.html",
	styleUrls: ["./patient-list-layout.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientListLayoutComponent implements OnInit {
	protected readonly listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "registration",
			icon: "all-patient",
			path: `/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}/registration`
		},
		{
			tabName: "appointments",
			icon: "appointment",
			path: `/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}/appointments`
		},
		{
			tabName: "inprogress",
			icon: "check-in",
			path: `/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}/inprogress`
		},
		{
			tabName: "pharmacy_billing",
			icon: "medication",
			path: `/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}/pharmacy-billing`
		},
		{
			tabName: "completed",
			icon: "check-light",
			path: `/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}/completed`
		}
	];
	protected readonly toggleListUrl = [
		`/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}/registration`,
		`/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}/appointments`,
		`/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}/inprogress`,
		`/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}/pharmacy-billing`,
		`/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}/completed`
	];

	constructor(protected router: Router) {}

	ngOnInit() {}
}
