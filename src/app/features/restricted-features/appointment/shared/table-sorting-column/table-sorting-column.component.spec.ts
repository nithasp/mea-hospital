import { ComponentFixture, TestBed } from "@angular/core/testing";

import { TableSortingColumnComponent } from "./table-sorting-column.component";

describe("TableSortingColumnComponent", () => {
	let component: TableSortingColumnComponent;
	let fixture: ComponentFixture<TableSortingColumnComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TableSortingColumnComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(TableSortingColumnComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
