/* eslint-disable @angular-eslint/no-output-on-prefix */
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { IFilterData } from "@shared/models/interfaces/computed/IFilter";

import { FilterResponse } from "../../../../appointment/shared/filter-checkbox/filter-checkbox.component";

@Component({
	selector: "app-view-filter-table-list",
	templateUrl: "./view-filter-table-list.component.html",
	styleUrls: ["./view-filter-table-list.component.scss"]
})
export class ViewFilterTableListComponent {
	@Input() config: any;
	@Output() handleFilters = new EventEmitter<any>();
	@Output() onHandleFilterApply = new EventEmitter<FilterResponse>();

	currentOpenFilter: string = "";

	onFilterClick() {
		this.currentOpenFilter = "";
	}

	onHandleFilters(filterData: IFilterData) {
		this.handleFilters.emit(filterData);
	}

	onItemFilterToggled(filterName: string) {
		this.currentOpenFilter = this.currentOpenFilter === filterName ? "" : filterName;
	}

	onItemFilterApply(data: FilterResponse) {
		this.onHandleFilterApply.emit(data);
	}
}
