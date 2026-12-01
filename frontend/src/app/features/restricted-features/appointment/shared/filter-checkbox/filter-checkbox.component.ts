/* eslint-disable prettier/prettier */
import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";

export interface FilterResponse {
	key: string;
	items: { value: any; checked: boolean; label: string }[];
}

export interface FilterOption {
	value: any;
	label: string;
	checked: boolean;
}

@Component({
	selector: "app-filter-checkbox",
	templateUrl: "./filter-checkbox.component.html",
	styleUrls: ["./filter-checkbox.component.scss"]
})
export class FilterCheckboxComponent implements OnInit {
	@Input() title: string = "";
	@Input() supTitle: string = "";
	@Input() optionTitle: string = "";
	@Input() optionTitle2: string = "";
	@Input() filterItems: any = [];
	@Input() countItems: number = 0;
	@Input() filterName: string = "";
	@Input() isFilterOpen: boolean = false;
	@Output() filterToggled = new EventEmitter<string>();
	@Output() filterApply = new EventEmitter<FilterResponse>();

	ngOnInit() {
		this.countItems = this.filterItems.filter((item: { checked: boolean }) => item.checked).length;
	}

	toggleFilter() {
		this.filterToggled.emit(this.filterName);
	}

	onStatusChange(item: any) {
		item.checked = !item.checked;
		this.countItems = this.filterItems.filter((item: { checked: boolean }) => item.checked).length;
	}

	clearFilters() {
		this.filterItems.forEach((item: { checked: boolean }) => (item.checked = false));
	}

	cancel() {
		this.isFilterOpen = false;
	}

	applyFilters() {
		this.isFilterOpen = false;
		this.filterApply.emit({ key: this.filterName, items: this.filterItems });
	}
}
