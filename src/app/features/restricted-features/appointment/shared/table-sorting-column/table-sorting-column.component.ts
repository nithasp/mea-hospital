import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";

@Component({
	selector: "app-table-sorting-column",
	templateUrl: "./table-sorting-column.component.html",
	styleUrls: ["./table-sorting-column.component.scss"]
})
export class TableSortingColumnComponent {
	columns: any[] = [];
	checkboxStates: boolean[] = [];
	initialCheckboxStates: boolean[] = [];

	constructor(public dialogRef: MatDialogRef<TableSortingColumnComponent>, @Inject(MAT_DIALOG_DATA) public data: any) {
		this.columns = [...data.columns];
		this.checkboxStates = this.columns.map(column => column.visible);
		this.initialCheckboxStates = [...this.checkboxStates];
	}

	drop(event: CdkDragDrop<any[]>) {
		moveItemInArray(this.columns, event.previousIndex, event.currentIndex);
	}

	save() {
		for (let i = 0; i < this.columns.length; i++) {
			this.columns[i].visible = this.checkboxStates[i];
		}
		this.checkboxStates = [...this.initialCheckboxStates];
		this.dialogRef.close(this.columns);
	}

	cancel() {
		this.dialogRef.close();
	}
}
