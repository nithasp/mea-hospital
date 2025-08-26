import { Component, OnInit } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { MAIN_MENU_ROUTES, MAIN_MENUS_KEYS, SUB_MENU_OPTIONS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { Subscription } from "rxjs";

@Component({
	selector: "app-schedule-master-layout",
	templateUrl: "./schedule-master-layout.component.html",
	styleUrls: ["./schedule-master-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }]
})
export class ScheduleMasterLayoutComponent implements OnInit {
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "staff",
			icon: "doctor",
			path: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff`
		},
		{
			tabName: "station",
			icon: "hospital",
			path: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/station/station-list`
		}
		// FYI: HIDE for now
		// {
		//   tabName: "equipment",
		//   icon: "equipment",
		//   path: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/equipment/equipment-list`
		// }
	];

	public toggleListUrl = [
		`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/doctor-list`,
		`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/other-medical-staff-list`,
		`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/station/station-list`
		// `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/equipment/equipment-list`
	];

	private routerSubscription: Subscription;

	constructor(public router: Router, private authenticationService: AuthenticationService) {}

	ngOnInit(): void {
		this.routerSubscription = this.router.events.subscribe(event => {
			if (event instanceof NavigationEnd) {
				this.checkAccessAndRedirect();
			}
		});

		this.checkAccessAndRedirect();
	}

	ngOnDestroy(): void {
		if (this.routerSubscription) {
			this.routerSubscription.unsubscribe();
		}
	}

	private checkAccessAndRedirect(): void {
		const key = MAIN_MENUS_KEYS.appointment + "_" + SUB_MENU_OPTIONS.SCHEDULE_MASTER_ADMIN;
		const hasWriteAccess = this.authenticationService.hasAccess(key);
		const currentUser = this.authenticationService.currentUser;
		const isDoctor = currentUser.medType.label === StaffTypeEnum.DOCTOR;
		const isMedicalParty = currentUser.medType.type === "MedicalPartyType";

		// Redirect to doctor schedule if user is doctor and have schedule master admin access
		if (!isMedicalParty || hasWriteAccess) return;

		if(currentUser.medType.label === StaffTypeEnum.OTHER_MEDICAL_STAFF) {
			let path = `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/other-staff-schedule/${currentUser.staffIdUlid}`;
			this.router.navigateByUrl(path);
		}

		if (isDoctor) {
			let path = `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/view-doctor-schedule/${currentUser.staffIdUlid}`;
			this.router.navigateByUrl(path);
		}

	}
}
