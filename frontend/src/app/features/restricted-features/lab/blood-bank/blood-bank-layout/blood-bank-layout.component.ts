import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";

@Component({
	selector: "app-blood-bank-layout",
	templateUrl: "./blood-bank-layout.component.html",
	styleUrls: ["./blood-bank-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "labBloodBank" }]
})
export class BloodBankLayoutComponent {
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "tab_stock",
			icon: "blood",
			path: "/lab/blood-bank/blood-stock"
		},
		{
			tabName: "tab_reserved",
			icon: "incoming-medical-request",
			path: "/lab/blood-bank/blood-reserved"
		},
		{
			tabName: "tab_dispatched",
			icon: "file-completed-outline",
			path: "/lab/blood-bank/blood-dispatched"
		}
	];

	public toggleListUrl = [
		"/lab/blood-bank/blood-stock",
		"/lab/blood-bank/blood-reserved",
		"/lab/blood-bank/blood-dispatched"
	];

	constructor(private translocoService: TranslocoService, public router: Router) {}
}
