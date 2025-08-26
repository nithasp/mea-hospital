import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
	selector: "app-appointment-management-layout",
	templateUrl: "./appointment-management-layout.component.html",
	styleUrls: ["./appointment-management-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" }]
})
export class AppointmentManagementLayoutComponent {
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
    {
			tabName: "Requested",
			icon: "pending",
			path: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}/requested`
		},
		{
			tabName: "Scheduled",
			icon: "calendar-done",
			path: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}/scheduled`
		},
		{
			tabName: "Completed",
			icon: "check-light",
			path: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}/completed`
		},
	];

	public toggleListUrl = [
    	`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}/requested/requested-list`,
		`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}/scheduled/schedule-list`,
		`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}/completed/complete-list`,
	];

	constructor(private translocoService: TranslocoService, public router: Router) {}

	public redirectToDoctorSchedule(): void {
		this.router.navigateByUrl(
			`${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}/doctor-schedule`
		);
	}
}
