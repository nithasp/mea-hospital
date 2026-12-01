/* eslint-disable prettier/prettier */
import { Component, EventEmitter, Input, Output } from "@angular/core";

import { FilterOption } from "../filter-checkbox/filter-checkbox.component";

@Component({
	selector: "app-filter-dropdown",
	templateUrl: "./filter-dropdown.component.html",
	styleUrls: ["./filter-dropdown.component.scss"]
})
export class FilterDropdownComponent {
	@Input() title: string = "";
	@Input() supTitle: string = "";
	@Input() optionTitle: string = "";
	@Input() optionTitle2: string = "";
	@Input() filterItems: FilterOption[] = [];
	@Input() filterItems2: any = [];
	@Input() filterName: string = "";
	@Input() isFilterOpen: boolean = false;
	@Output() filterToggled = new EventEmitter<string>();
	@Output() filterApply = new EventEmitter<any>();
	selectedValue: string;
	selectedValue2: string;

	toggleFilter() {
		this.filterToggled.emit(this.filterName);
	}

	onStatusChange(item: any) {
		item.checked = !item.checked;
	}

	clearFilters() {
		this.selectedValue = "";
		this.filterItems.forEach((item: { checked: boolean }) => (item.checked = false));
	}

	cancel() {
		this.isFilterOpen = false;
	}

	applyFilters() {
		this.isFilterOpen = false;

		const found = this.filterItems.find(item => item.label === this.selectedValue);
		if (found) {
			found.checked = true;
		}
		this.filterApply.emit({ key: this.filterName, items: [found] });
	}
}
