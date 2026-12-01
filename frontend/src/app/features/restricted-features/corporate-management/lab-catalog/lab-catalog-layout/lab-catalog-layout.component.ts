import { Component } from "@angular/core";
import { NavigationStart, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { getNumberFromString } from "@shared/functions";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";
import { CatalogPricingStateService } from "@shared/services/local-services/state/catalog-pricing-state.service";

@Component({
	selector: "app-lab-catalog-layout",
	templateUrl: "./lab-catalog-layout.component.html",
	styleUrls: ["./lab-catalog-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class LabCatalogLayoutComponent extends BaseComponent {
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "lab_item",
			icon: "erlenmeyer-flask",
			path: "/corporate-management/lab-catalog/lab-item"
		},
		{
			tabName: "lab_group",
			icon: "seed-configuration",
			path: "/corporate-management/lab-catalog/lab-group"
		}
	];
	public toggleListUrl = ["/corporate-management/lab-catalog/lab-item", "/corporate-management/lab-catalog/lab-group"];
	public menuTabList: IInnerSideMenuList[] = [];
	public labId: number = 0;

	constructor(
		private translocoService: TranslocoService,
		public router: Router,
		private catalogPricingStateService: CatalogPricingStateService
	) {
		super();

		this.router.events.pipe(this.pickUntil()).subscribe(event => {
			if (event instanceof NavigationStart) {
				this._setLabId(event.url);
			}
		});
		this._setLabId(this.router.url);
	}

	private _setupMatTab(): void {
		this.menuTabList = this.router.url.includes("/corporate-management/lab-catalog/lab-item")
			? [
					{
						title: this.translocoService.selectTranslate("lab_item", {}, "corporateManagement"),
						link: `/corporate-management/lab-catalog/lab-item/${this.labId ? this.labId : "create"}`,
						pathMatch: "/corporate-management/lab-catalog/lab-item",
						isDynamic: false
					},
					{
						title: this.translocoService.selectTranslate("pricing", {}, "corporateManagement"),
						link: `/corporate-management/lab-catalog/lab-item/${this.labId}/pricing`,
						pathMatch: `/corporate-management/lab-catalog/lab-item/${this.labId}/pricing`,
						isDynamic: false
					}
			  ]
			: [
					{
						title: this.translocoService.selectTranslate("lab_group", {}, "corporateManagement"),
						link: `/corporate-management/lab-catalog/lab-group/${this.labId ? this.labId : "create"}`,
						pathMatch: "/corporate-management/lab-catalog/lab-group",
						isDynamic: false
					},
					{
						title: this.translocoService.selectTranslate("pricing", {}, "corporateManagement"),
						link: `/corporate-management/lab-catalog/lab-group/${this.labId}/pricing`,
						pathMatch: `/corporate-management/lab-catalog/lab-group/${this.labId}/pricing`,
						isDynamic: false
					}
			  ];
	}

	private _setLabId(url: string): void {
		const paramId = url
			.replace("/corporate-management/lab-catalog/lab-item/", "")
			.replace("/corporate-management/lab-catalog/lab-group/", "")
			.split("/")
			.at(0);
		// TODO: Refactor with params
		const formattedParamId = Number(getNumberFromString(paramId ?? ""));
		if (!isNaN(formattedParamId)) {
			if (paramId === "") {
				this.catalogPricingStateService.clearState();
			}
			this.labId = Number(formattedParamId);
		}
		this._setupMatTab();
	}
}
