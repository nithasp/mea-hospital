import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { Component } from "@angular/core";
import { NavigationEnd, NavigationStart, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { IMainMenu } from "@shared/models/interfaces/base/IMenu";
import { filter } from "rxjs";

@Component({
	selector: "app-order-sheet-sidenav",
	templateUrl: "./order-sheet-sidenav.component.html",
	styleUrls: ["./order-sheet-sidenav.component.scss"]
})
export class OrderSheetSidenavComponent {
	navigationMenu: IMainMenu[] = [
		{
			label: this._translocoService.translate("order_sheet", {}, "billing"),
			link: "",
			key: "",
			hasSubMenu: false,
			subMenus: []
		}
	];

	public currentURL: string;

	constructor(private router: Router, private _translocoService: TranslocoService) {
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
