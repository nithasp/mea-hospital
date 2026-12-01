import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges
} from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";

enum IconNames {
	OPEN = "drop-down",
	CLOSE = "drop-up"
}

enum ResultStatus {
	RE_PROCESS = "RE_PROCESS",
	REPORTED = "REPORTED",
	IN_PROGRESS = "IN_PROGRESS"
}

interface Result {
	id?: string;
	name: string;
	status: ResultStatus;
}

interface Item {
	title: string;
	results: Result[];
}

interface ExaminationDetail {
	id: number;
	lab_class: string;
	lab_item: string;
	status: string;
	severity: string;
	expanded?: boolean; // Optional property to track accordion state
}

interface Item {
	visit_uuid: string;
	visit_no: string;
	created_at: string;
	examination_details: ExaminationDetail[];
	expanded: boolean;
}

@Component({
	selector: "app-history-list-menu",
	templateUrl: "./history-list-menu.component.html",
	styleUrls: ["./history-list-menu.component.scss"]
})
export class HistoryListMenuComponent extends BaseComponent implements OnInit, OnChanges {
	@Input() patientId: string;
	@Output() orderDated: string;
	@Output() reportIdSelected = new EventEmitter<string>();

	public items: Item[] = [];
	public IconNames = IconNames;
	public accordionItem = {
		expanded: false
	};
	// TODO: dynamic
	public activeItemKey: { [key: number]: string } = {};
	public filteredItems: Item[] = [];

	expandedIndex = 0;
	statusFilter: any;
	isfilterOpen: boolean;

	statusOptions: Array<{ id: number | string; label: string; enumValue: ResultStatus }> = [
		{ id: 1, label: "In Progress", enumValue: ResultStatus.IN_PROGRESS },
		{ id: 2, label: "Completed", enumValue: ResultStatus.REPORTED },
		{ id: 3, label: "Reprocess", enumValue: ResultStatus.RE_PROCESS }
	];

	selectedStatus: Array<number | string> = [];
	patientuuId: string;

	searchTerm: string = "";

	constructor(private LabAllHttpService: LabAllHttpService, private changeDetectorRef: ChangeDetectorRef) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		this.patientuuId = this.patientId;
		this.loadList();
		this.changeDetectorRef.detectChanges();
	}

	getIconByStatus(status: string): string {
		const statusIconMap = {
			[ResultStatus.RE_PROCESS]: "ic-repeat", // reprocess
			[ResultStatus.REPORTED]: "check-circle", // completed
			[ResultStatus.IN_PROGRESS]: "order-pending" // icon yellow
		};
		return statusIconMap[status as ResultStatus] || "icon-for-default";
	}

	ngOnInit() {
		this.selectedStatus = this.statusOptions.map(option => option.id);
		this.loadList();
	}

	loadList(): void {
		if (!this.patientId) return;

		let params: any = {};
		if (this.searchTerm) {
			params["search"] = this.searchTerm;
		}

		if (this.selectedStatus && this.selectedStatus.length > 0) {
			params["status"] = this.selectedStatus.join(",");
		}
		this.LabAllHttpService.getLabHistory(this.patientId, {})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response.data) {
						const sortedVisits = response.data.sort(
							(a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
						);

						this.items = sortedVisits.map((visit: any, index: number) => ({
							visit_uuid: visit.visit_uuid,
							visit_no: visit.visit_no,
							created_at: visit.created_at,
							examination_details: visit.examination_details.map((detail: any) => ({
								id: detail.id,
								lab_class: detail.lab_class,
								lab_item: detail.lab_item,
								status: detail.status,
								severity: detail.severity
							})),
							expanded: index === 0
						}));
						console.log("Processed Items:", this.items);
						this.changeDetectorRef.detectChanges();
					} else {
						console.error("API response was unsuccessful or did not contain data.");
					}
				},
				error: error => {
					console.error("Failed to fetch lab history:", error);
				}
			});
	}

	selectReport(reportId: string) {
		// Emit the selected reportId to the parent component
		this.reportIdSelected.emit(reportId);
	}

	toggleAccordionItem(item: any): void {
		item.expanded = !item.expanded; // Toggle expanded state for the clicked item
	}

	setActiveItem(groupIndex: number, itemKey: string) {
		this.activeItemKey[groupIndex] = itemKey;
	}

	isTextDisable(status: string): boolean {
		return status !== "RE_PROCESS" && status !== "REPORTED";
	}

	onStatusChange(item: { id: number | string; label: string }) {
		if (this.selectedStatus.includes(item.id)) {
			this.selectedStatus = this.selectedStatus.filter(id => id !== item.id);
		} else {
			this.selectedStatus.push(item.id);
		}
	}

	onFilterApply() {
		this.loadList();
		this.isfilterOpen = false;
	}

	clearFilters() {
		this.selectedStatus = [];
		this.loadList();
		this.isfilterOpen = false;
	}

	onFilterToggled() {
		this.isfilterOpen = !this.isfilterOpen;
	}
}
