import { Component } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";

@Component({
	selector: "app-pharmacy-catalog-layout",
	templateUrl: "./pharmacy-catalog-layout.component.html",
	styleUrls: ["./pharmacy-catalog-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class PharmacyCatalogLayoutComponent {
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "pharmacy_item",
			icon: "erlenmeyer-flask",
			path: "/corporate-management/pharmacy-catalog/pharmacy-item"
		},
		{
			tabName: "pharmacy_group",
			icon: "seed-configuration",
			path: "/corporate-management/pharmacy-catalog/pharmacy-group"
		}
	];

	public toggleListUrl = [
		"/corporate-management/pharmacy-catalog/pharmacy-item",
		"/corporate-management/pharmacy-catalog/pharmacy-group"
	];

	constructor(private translocoService: TranslocoService, public router: Router) {}
}
