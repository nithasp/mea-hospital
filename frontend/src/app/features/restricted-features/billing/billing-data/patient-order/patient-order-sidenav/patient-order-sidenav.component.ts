import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { IMainMenu } from '@shared/models/interfaces/base/IMenu';
import { filter } from 'rxjs';

@Component({
  selector: 'app-patient-order-sidenav',
  templateUrl: './patient-order-sidenav.component.html',
  styleUrls: ['./patient-order-sidenav.component.scss'],
  
})
export class PatientOrderSidenavComponent {
  navigationMenu: IMainMenu[] = [
    {
			label: "Patient Order",
			link: "",
			key: "",
			hasSubMenu: false,
			subMenus: []
		},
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
