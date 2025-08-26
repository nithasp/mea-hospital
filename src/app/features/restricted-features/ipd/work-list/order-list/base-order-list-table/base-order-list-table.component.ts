import { Component, Injector, Input } from "@angular/core";

@Component({
	selector: "app-base-order-list-table",
	templateUrl: "./base-order-list-table.component.html",
	styleUrls: ["./base-order-list-table.component.scss"]
})
export class BaseOrderListTableComponent {
	@Input() data: any[];
	@Input() config: any;

	constructor(private injector: Injector) {}

	createInjector(row: any, column: any): Injector {
		return Injector.create({
			providers: [
				{ provide: "row", useValue: row },
				{ provide: "column", useValue: column }
			],
			parent: this.injector
		});
	}

	areAllSelected(): boolean {
		return !!this.data.length && this.data.every(item => item.selected);
	}

	toggleAll(event: any): void {
		console.log("cjeclbox ebvent", event);
		const isChecked = event.checked;
		this.data.forEach(item => (item.selected = isChecked));
		this.onSelectionChange();
	}

	onSelectionChange() {
		// Optionally, emit an event or do something on selection change
	}
}
