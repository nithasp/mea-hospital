import { ComponentFixture, TestBed } from "@angular/core/testing";

import { ReportItemsComponent } from "./report-items.component";

describe("ReportItemsComponent", () => {
	let component: ReportItemsComponent;
	let fixture: ComponentFixture<ReportItemsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ReportItemsComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(ReportItemsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
