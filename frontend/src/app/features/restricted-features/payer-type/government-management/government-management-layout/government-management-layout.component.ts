import { filter, Subject, takeUntil } from "rxjs";

import { Component, OnDestroy } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";

@Component({
	selector: "app-government-management-layout",
	templateUrl: "./government-management-layout.component.html",
	styleUrls: ["./government-management-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerGovernmentManagement" }]
})
export class GovernmentManagementLayoutComponent implements OnDestroy {
	menuTabList: IInnerSideMenuList[] = [];
	toggleListUrl = ["/payer-type/government-management"];
	selectedTab = 0;
	private destroy$ = new Subject<void>();

	constructor(private translocoService: TranslocoService, public router: Router) {
		this.initMenu();
		this.router.events
			.pipe(
				filter(event => event instanceof NavigationEnd),
				takeUntil(this.destroy$)
			)
			.subscribe(() => {
				this.updateMenuBasedOnRoute();
			});
	}

	ngOnDestroy() {
		this.destroy$.next();
		this.destroy$.complete();
	}

	private initMenu() {
		this.menuTabList = [
			{
				title: this.translocoService.selectTranslate("information", {}, "payerGovernmentManagement"),
				link: "/payer-type/government-management/create",
				pathMatch: "full",
				isDynamic: false,
				isDisabled: false
			},
			{
				title: this.translocoService.selectTranslate("government_plan", {}, "payerGovernmentManagement"),
				link: "/payer-type/government-management/0/0/plan",
				pathMatch: "full",
				isDynamic: false,
				isDisabled: false
			}
		];
	}

	private updateMenuBasedOnRoute(): void {
		const urlSegments = this.router.url.split("/");
		const isCreate = urlSegments.includes("create") && !urlSegments.includes("plan");
		const isUpdate = urlSegments.includes("update") && !urlSegments.includes("plan");
		const isDuplicateCreate = urlSegments.includes("duplicate-create");

		if (isDuplicateCreate) {
			this.selectedTab = 1;
		} else {
			this.selectedTab = this.menuTabList.findIndex(menu => this.router.url.startsWith(menu.link));
		}

		if (isUpdate) {
			const updateIndex = urlSegments.findIndex(segment => segment === "update");
			if (updateIndex > 1) {
				const id = urlSegments[updateIndex - 2];
				const companyId = urlSegments[updateIndex - 1];

				this.menuTabList[0].link = `/payer-type/government-management/${id}/${companyId}/update`;
				this.menuTabList[1].link = `/payer-type/government-management/${id}/${companyId}/plan`;
				this.menuTabList[1].isDisabled = false;
			}
		} else if (isCreate) {
			this.menuTabList[0].link = `/payer-type/government-management/create`;
			this.menuTabList[1].isDisabled = true;
		}
	}
}
