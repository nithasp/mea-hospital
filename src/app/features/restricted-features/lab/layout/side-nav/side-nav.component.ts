import { filter } from "rxjs";

import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { Component } from "@angular/core";
import { NavigationEnd, NavigationStart, Router } from "@angular/router";
import { IMainMenu } from "@shared/models/interfaces/base/IMenu";

@Component({
	selector: "app-side-nav",
	templateUrl: "./side-nav.component.html",
	styleUrls: ["./side-nav.component.scss"]
})
export class SideNavComponent {
	navigationMenu: IMainMenu[] = [
		{
			label: "Patient Investigation",
			link: "lab/patient-investigation",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
		{
			label: "Reports",
			link: "lab/report-entry",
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
		}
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
