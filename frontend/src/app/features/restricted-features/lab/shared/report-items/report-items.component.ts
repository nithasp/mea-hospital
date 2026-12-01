import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";

import { HeaderData, LabData } from "../../report-entry/view-patient-details/report-result/report-result.component";

@Component({
	selector: "app-report-items",
	templateUrl: "./report-items.component.html",
	styleUrls: ["./report-items.component.scss"]
})
export class ReportItemsComponent implements OnChanges {
	@Input() dataSource: LabData[] = [];
	@Input() dataHeader: HeaderData[] = [];
	@Output() rowEdited = new EventEmitter<LabData>();
	@Input() selectedReport: any = null;

	constructor(private cd: ChangeDetectorRef) {
		console.log("dataHeader", this.dataHeader);
	}

	displayedColumns: string[] = [];
	displayedHeaders: string[] = [];

	editingRowId: number | null = null;
	isTableInEditMode = false;
	isLoading = false;

	ngOnChanges(changes: SimpleChanges) {
		const headerTitleMap = {
			itemId: "Item ID",
			invElement: "Inv. Element",
			result: "Result",
			unit: "Unit",
			normalRange: "Normal Range",
			comment: "Comment"
		};

		if (changes["dataSource"] && changes["dataSource"].currentValue) {
			const firstRow = changes["dataSource"].currentValue[0] as { [key: string]: any };
			if (firstRow) {
				this.displayedColumns = Object.keys(firstRow);
				this.displayedHeaders = this.displayedColumns.map(
					key => headerTitleMap[key as keyof typeof headerTitleMap] || key
				);
			}
		}
	}

	toggleTableEditMode() {
		this.isTableInEditMode = !this.isTableInEditMode;

		this.cd.detectChanges();
	}

	saveRow(row: LabData) {
		// Implement API call or other logic here
		this.rowEdited.emit(row); // Emit the edited row
		this.editingRowId = null; // Exit edit mode
	}

	cancelEdit() {
		this.editingRowId = null;
	}
}
