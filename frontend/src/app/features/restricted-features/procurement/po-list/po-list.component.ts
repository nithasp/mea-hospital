import { Subscription } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

import { PoSharedService } from "./po-shared.service";

@Component({
	selector: "app-polist",
	templateUrl: "./po-list.component.html",
	styleUrl: "./po-list.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "procurementPoList" }]
})
export class POListComponent extends BaseComponent implements OnInit, AfterViewInit {
	private countData: any = {};
	private eventSubscription!: Subscription;
	public listingTabList: Array<{ tabName: string; icon: string; path: string; count: number }> = [];

	constructor(
		protected router: Router,
		private activatedRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private poSharedEventService: PoSharedService
	) {
		super();
	}

	ngOnInit(): void {
		this.eventSubscription = this.poSharedEventService.event$.subscribe(data => {
			this.countData = data;
			this.updateListingTabList();
		});
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngAfterViewInit(): void {}

	private updateListingTabList(): void {
		this.listingTabList = [
			{
				tabName: "pending",
				icon: "pending",
				path: `/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementPOList}/pending`,
				count: this.countData.pending || 0
			},
			{
				tabName: "complete",
				icon: "check-light",
				path: `/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementPOList}/complete`,
				count: this.countData.complete || 0
			}
		];
	}

	public toggleListUrl = [
		`/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementPOList}/pending`,
		`/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementPOList}/complete`
	];
}
