import { ComponentFixture, TestBed } from "@angular/core/testing";

import { ViewFilterTableListComponent } from "./view-filter-table-list.component";

describe("ViewOrdersDetailsComponent", () => {
	let component: ViewFilterTableListComponent;
	let fixture: ComponentFixture<ViewFilterTableListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ViewFilterTableListComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(ViewFilterTableListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
