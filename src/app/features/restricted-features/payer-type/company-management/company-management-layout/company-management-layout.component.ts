import { Subject } from "rxjs";
import { filter, takeUntil } from "rxjs/operators";

import { Component, OnDestroy } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";

@Component({
	selector: "app-company-management-layout",
	templateUrl: "./company-management-layout.component.html",
	styleUrls: ["./company-management-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerType" }]
})
export class CompanyManagementLayoutComponent implements OnDestroy {
	menuTabList: IInnerSideMenuList[] = [];
	toggleListUrl = ["/payer-type/company-contract-management"];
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
				title: this.translocoService.selectTranslate("infomation", {}, "payerType"),
				link: "/payer-type/company-contract-management/create",
				pathMatch: "full",
				isDynamic: false,
				isDisabled: false
			},
			{
				title: this.translocoService.selectTranslate("corporate_plan", {}, "payerType"),
				link: "/payer-type/company-contract-management/0/0/plan",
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

				this.menuTabList[0].link = `/payer-type/company-contract-management/${id}/${companyId}/update`;
				this.menuTabList[1].link = `/payer-type/company-contract-management/${id}/${companyId}/plan`;
				this.menuTabList[1].isDisabled = false;
			}
		} else if (isCreate) {
			this.menuTabList[0].link = `/payer-type/company-contract-management/create`;
			this.menuTabList[1].isDisabled = true;
		}
	}
}
