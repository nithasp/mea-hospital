import { filter, switchMap } from "rxjs/operators";

import { Component } from "@angular/core";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { IFilterData } from "@shared/models/interfaces/computed/IFilter";

import { BaseComponent } from "./base.component";

@Component({
	selector: "app-base-subscription-handler",
	template: "",
	standalone: true
})
export class BaseListingComponent extends BaseComponent {
	protected sessionFilterData: IFilterData;

	protected currentPage!: number;

	constructor(protected route: ActivatedRoute, protected router: Router) {
		super();
		this.handlePaginationChange();
	}

	loadData(page: number) {}

	protected setPageAndLoadData(page: number) {
		this.currentPage = page;
		this.router.navigate([], {
			queryParams: { page },
			queryParamsHandling: "merge"
		});
	}

	protected handlePaginationChange() {
		this.router.events
			.pipe(
				filter(event => event instanceof NavigationEnd),
				this.pickFirstOrUntil(),
				switchMap(() => this.route.queryParams),
				this.pickUntil()
			)
			.subscribe(queryParams => {
				const page = +queryParams["page"] || 1;
				if (page && this.currentPage !== page) {
					this.currentPage = page;
					this.loadData(this.currentPage);
				}
			});
	}
}
