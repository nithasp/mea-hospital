import { filter } from "rxjs";

import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { Component } from "@angular/core";
import { NavigationEnd, NavigationStart, Router } from "@angular/router";
import { IMainMenu } from "@shared/models/interfaces/base/IMenu";

@Component({
	selector: "app-or-request-sidenav",
	templateUrl: "./or-request-sidenav.component.html",
	styleUrls: ["./or-request-sidenav.component.scss"]
})
export class OrRequestSidenavComponent {
	navigationMenu: IMainMenu[] = [
		{
			label: "OR Request",
			link: "or-request",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		// {
		// 	label: "V/S",
		// 	link: "vitals",
		// 	key: "",
		// 	hasSubMenu: false,
		// 	subMenus: []
		// },
		{
			label: "Surgeon Note",
			link: "surgeon-note",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: "Anesthetist Note",
			link: "anesthetist-note",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: "Nurse Note",
			link: "nurse-note",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
    {
			label: "Examination Note",
			link: "examination-note",
      key: "",
			hasSubMenu: false,
			subMenus: []
    },
    {
			label: "Patient Order",
			link: "patient-order",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
    {
      label: "Appointment",
      link: "patient-appointment",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "Investigation Reports",
      link: "reports",
      key: "",
      hasSubMenu: false,
      subMenus: []
    }
		// {
		// 	label: "Certificate & Forms",
		// 	link: null,
		// 	key: "",
		// 	hasSubMenu: false,
		// 	subMenus: []
		// }
	];

	public currentURL: string;

	constructor(private router: Router) {
		this.router.events
			.pipe(
				filter((event: any) => {
					return event instanceof NavigationEnd || event instanceof NavigationStart;
				})
			)
			.subscribe(event => {
				this.currentURL = event.url.split("/").pop().split("?")[0];
			});
	}
	updatingMenu = false;

	dropSidebarMenu(event: CdkDragDrop<string[]>) {
		moveItemInArray(this.navigationMenu, event.previousIndex, event.currentIndex);
	}
}
