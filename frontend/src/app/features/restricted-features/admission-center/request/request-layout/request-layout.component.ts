import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
	selector: "app-request-layout",
	templateUrl: "./request-layout.component.html",
	styleUrls: ["./request-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "admissionCenter" }]
})
export class RequestLayoutComponent {
	// public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
	// 	{
	// 		tabName: "admit_request",
	// 		icon: "book-bed",
	// 		path: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}/admit-request`
	// 	},
	// 	{
	// 		tabName: "bed_transfer_request",
	// 		icon: "bed-transfer",
	// 		path: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}/bed-overview`
	// 	}
	// ];

  public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "pending",
			icon: "order-pending",
			path: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}/admit-request/pending`
		},
		{
			tabName: "complete",
			icon: "verify-check",
			path: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}/admit-request/complete`
		}
	];

  public toggleListUrl = [
		`/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}/admit-request/pending`,
    `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}/admit-request/complete`,
	];

	constructor(private translocoService: TranslocoService, public router: Router) {
  }
}
