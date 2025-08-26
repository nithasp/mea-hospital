import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	Output,
	SimpleChanges,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormBuilder } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { IFiltersComboConfig, IFiltersComboTabListConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { ContentViewComponent } from "../content-view/content-view.component";

@Component({
	standalone: true,
	selector: "app-filters-combo-tab",
	templateUrl: "./filters-combo-tab.component.html",
	styleUrls: ["./filters-combo-tab.component.scss"],
	imports: [CommonModule, TabComponent, ContentViewComponent]
})
export class FiltersComboTabComponent extends BaseComponent implements AfterViewInit, OnChanges {
	@ViewChild("tabContent") tabContent: TemplateRef<any>;

	@Input() filtersConfig: IFiltersComboConfig[];
	@Input() filterComboForm = this.fb.group({});
	@Input() filterTabs: IFiltersComboTabListConfig[] = [];
	@Input() selectedFilterCount: number = 0;
	@Input() checkBoxStatus: string = "";
	@Output() tabChanged = new EventEmitter<number>();

	public tabs: ITab[] = [];
	public selectedTabIndex = 0;

	constructor(private fb: FormBuilder) {
		super();
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["filterTabs"]?.currentValue !== changes["filterTabs"]?.previousValue) {
			this.tabs = [];
			this.filterTabs.forEach(each => {
				this.tabs.push({
					label$: each.tabName$,
					contentTemplate: this.tabContent
				});
			});
			this.selectedTabIndex = 0;
		}
	}

	ngAfterViewInit() {
		this.tabs = [];
		this.filterTabs.forEach(each => {
			this.tabs.push({
				label$: each.tabName$,
				contentTemplate: this.tabContent
			});
		});
	}

	public tabChangeEvent(event: number | string) {
		this.selectedTabIndex = +event;
		this.tabChanged.emit(this.selectedTabIndex);
	}

	override ngOnDestroy(): void {
		this.tabs = [];
	}
}
