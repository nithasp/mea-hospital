import { CdkAccordionModule } from "@angular/cdk/accordion";
import { CdkListboxModule } from "@angular/cdk/listbox";
import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatTabsModule } from "@angular/material/tabs";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

import { CommonDateTimePipe } from "../../shared/pipes/common-date-time.pipe";
import { BlockEmptyComponent } from "../blocks/block-empty/block-empty.component";
import { BlockInfoComponent } from "../blocks/block-info/block-info.component";
import { CardComponent } from "../cards/card/card.component";
import { IconComponent } from "../icon/icon.component";
import { LoaderContentComponent } from "../loaders/loader-content/loader-content.component";
import { TabLinksModule } from "../tabs/tab-links/tab-links.module";

interface Item {
	title: string;
	visitno: string;
	content: string;
	status: string;
	examination_id: number;
	examination_detail_id: number;
	visit_uuid: string;
	type: string;
	isActive: boolean;
}

interface TestItem {
	examination_id: number;
	examination_detail_id: number;
	status: string;
	type: string;
	test_name: string;
	order_created_at: string;
}

interface Visit {
	visit_uuid: string;
	visit_no: number;
	visit_type: string;
	visit_created_at: string;
	test_items: TestItem[];
}

interface TabContent {
	label: string;
	visits: Visit[];
}

@Component({
	selector: "app-sidebar-accordion-complex",
	templateUrl: "./sidebar-accordion-complex.component.html",
	styleUrls: ["./sidebar-accordion-complex.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }],
	imports: [
		CommonModule,
		CdkAccordionModule,
		BlockInfoComponent,
		CardComponent,
		TabLinksModule,
		FormsModule,
		ReactiveFormsModule,
		CdkListboxModule,
		IconComponent,
		MatTabsModule,
		CommonDateTimePipe,
		LoaderContentComponent,
		BlockEmptyComponent
	]
})
export class SidebarAccordionComplexComponent implements OnChanges {
	@Input() maxWidth?: string = "220px";
	@Input() minWidth?: string = "220px";
	@Input() minHeight?: string = "80vh";
	@Input() data: any;
	@Input() isLoading = false;

	@Output() itemSelected: EventEmitter<{
		examination_id: number;
		examination_detail_id: number;
		type: any;
		status: any;
	}> = new EventEmitter();

	tabContents: any[] = [];
	OrderDate: string;
	activeItemId: string | null = null;
	activeItems: Map<string, string> = new Map();

	constructor(private cdr: ChangeDetectorRef) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["data"]) {
			this.transformData();
			this.cdr.detectChanges();
		}
	}

	private transformData(): void {
		const allTab: TabContent = { label: "All", visits: this.data?.data };
		const labTab: TabContent = {
			label: "Lab",
			visits: this.filterVisitsByType("Lab")
		};
		const radiologyTab: TabContent = {
			label: "Radiology",
			visits: this.filterVisitsByType("Radiology")
		};

		this.tabContents = [allTab, labTab, radiologyTab];
		this.markFirstReportedItemAsActive();
	}

	private filterVisitsByType(type: string): Visit[] {
		return this.data?.data?.map((visit: Visit) => ({
			...visit,
			test_items: visit.test_items.filter(item => item.type === type)
		}));
	}

	private markFirstReportedItemAsActive(): void {
		let firstReportedInAllTabFound = false;

		this.tabContents.forEach(tab => {
			if (tab.label === "All" && Array.isArray(tab?.visits)) {
				for (const visit of tab?.visits) {
					if (firstReportedInAllTabFound) break;
					for (const item of visit.test_items) {
						if (item.status === "REPORTED") {
							item.isActive = true;
							firstReportedInAllTabFound = true;
							break;
						}
					}
				}
			} else if (tab.label === "Lab" || tab.label === "Radiology") {
				tab?.visits?.forEach((visit: { test_items: any[] }) => {
					const firstReported = visit.test_items.find(item => item.status === "REPORTED");
					if (firstReported) {
						visit.test_items.forEach(item => (item.isActive = false));
						firstReported.isActive = true;
					}
				});
			}
		});

		if (firstReportedInAllTabFound) {
			this.tabContents.forEach(tab => {
				if (tab.label !== "All") {
					tab.visits.forEach((visit: { test_items: any[] }) => {
						visit.test_items.forEach(item => (item.isActive = false));
					});
				}
			});
		}
	}

	getStatusClass(status: string): string {
		switch (status) {
			case "REPORTED":
				return "icon-status-success";
			case "IN_PROGRESS":
				return "icon-status-warning";
			case "REPROCESS":
				return "icon-status-reprocess";
			default:
				return "";
		}
	}

	getStatusIcon(status: string): string {
		switch (status) {
			case "REPORTED":
				return "check-circle";
			case "IN_PROGRESS":
				return "order-pending";
			case "REPROCESS":
				return "ic-repeat";
			default:
				return "info";
		}
	}

	setActiveItem(clickedItem: any): void {
		this.tabContents.forEach(tab => {
			tab.visits.forEach((visit: { test_items: any[] }) => {
				visit.test_items.forEach(item => {
					item.isActive = false;
				});
			});
		});
		clickedItem.isActive = true;
		this.itemSelected.emit({
			examination_id: clickedItem.examination_id,
			examination_detail_id: clickedItem.examination_detail_id,
			type: clickedItem.type,
			status: clickedItem.status
		});
	}
}
