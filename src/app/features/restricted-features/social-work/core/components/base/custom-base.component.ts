import { Component, OnDestroy } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { BaseComponent } from "@shared/components/base/base.component";

import { ICommonFilters } from "../../interfaces/base/IFilters";

@Component({
	selector: "app-base-subscription-handler",
	template: "",
	standalone: true
})
export class CustomBaseComponent extends BaseComponent implements OnDestroy {
	override setFilterPage(pageConfig: ICommonFilters, data: PageEvent) {
		if (data.pageSize !== pageConfig.per_page) {
			pageConfig.page = 1;
		} else {
			pageConfig.page = data.pageIndex + 1;
		}
		pageConfig.per_page = data.pageSize;
		this.isDefaultPageSet = true;
	}

	override setSortFields(pageConfig: ICommonFilters, sortInfo: Sort) {
		if (!sortInfo.direction) {
			pageConfig.sort = {};
		} else {
			pageConfig.sort = {
				[sortInfo.active]: { dir: sortInfo.direction, index: 1 }
			};
		}
	}

	override setDefaultPage(pageConfig: ICommonFilters) {
		pageConfig.page = window.history.state.page || 1;
	}

	override handlePageOnFiltersChange(pageConfig: ICommonFilters) {
		if (this.isDefaultPageSet) {
			pageConfig.page = 1;
		} else {
			this.isDefaultPageSet = true;
		}
	}
}
