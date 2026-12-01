import { AfterViewInit, Directive, ElementRef, HostListener, Renderer2 } from "@angular/core";
import { GenericTableComponent } from "@ui/tables/generic-table/generic-table.component";

@Directive({
	selector: "[appCustomCheckboxTable]"
})
export class CustomCheckboxTableDirective implements AfterViewInit {
	private checkboxes: HTMLInputElement[] = [];
	private masterCheckbox: HTMLInputElement;

	constructor(private el: ElementRef, private renderer: Renderer2, private table: GenericTableComponent) {}

	ngAfterViewInit(): void {
		this.addMasterCheckbox();
		this.addCheckboxesToRows();
	}

	// ngOnInit(): void {
	// 	if (this.table.columns) {
	// 		this.table.columns.unshift({
	// 			valueFieldPath: null, // Set to null as before
	// 			fieldId: "checkbox", // Use 'checkbox' as an identifier for this column
	// 			columnLabel: of("Select"), // Observable with label 'Select'
	// 			hide: false, // Show the column by default
	// 			width: "50px", // Set width as before
	// 			sortable: false, // Column is non-sortable as before
	// 			formatter: () => "" // Empty formatter; adapt as needed
	// 			// You might need to fill other properties based on your application needs
	// 		});
	// 	}
	// }

	@HostListener("click", ["$event"])
	// handleCheckboxClick(event: Event): void {
	// 	const target = <HTMLInputElement>event.target;

	// 	if (target.classList.contains("app-table-checkbox")) {
	// 		event.stopPropagation();
	// 		this.updateMasterCheckboxStatus();
	// 	}

	// 	if (target.classList.contains("master-checkbox")) {
	// 		event.stopPropagation();
	// 		const isChecked = target.checked;
	// 		this.checkboxes.forEach(checkbox => (checkbox.checked = isChecked));
	// 		this.updateMasterCheckboxStatus();
	// 	}
	// }
	private addMasterCheckbox(): void {
		const tableHeader = this.el.nativeElement.querySelector("thead tr");
		if (tableHeader) {
			const th = this.renderer.createElement("th");
			this.masterCheckbox = this.renderer.createElement("input");
			this.renderer.setProperty(this.masterCheckbox, "type", "checkbox");
			this.renderer.addClass(this.masterCheckbox, "master-checkbox");
			this.renderer.appendChild(th, this.masterCheckbox);
			this.renderer.insertBefore(tableHeader, th, tableHeader.firstChild);
		}
	}

	private addCheckboxesToRows(): void {
		const tableRows = this.el.nativeElement.querySelectorAll("tbody tr");
		tableRows.forEach((row: HTMLTableRowElement) => {
			const cell = this.renderer.createElement("td");
			const checkbox = this.renderer.createElement("input");
			this.renderer.setProperty(checkbox, "type", "checkbox");
			this.renderer.addClass(checkbox, "app-table-checkbox");
			this.checkboxes.push(checkbox);
			this.renderer.appendChild(cell, checkbox);
			this.renderer.insertBefore(row, cell, row.firstChild);
		});
	}

	private updateMasterCheckboxStatus(): void {
		const allChecked = this.checkboxes.every(checkbox => checkbox.checked);
		const allUnchecked = this.checkboxes.every(checkbox => !checkbox.checked);
		this.masterCheckbox.checked = allChecked;
		this.masterCheckbox.indeterminate = !allChecked && !allUnchecked;
	}
}
