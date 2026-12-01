import { ComponentFixture, TestBed } from "@angular/core/testing";

import { StaffSchedulePlanComponent } from "./staff-schedule-plan.component";

describe("StaffSchedulePlanComponent", () => {
	let component: StaffSchedulePlanComponent;
	let fixture: ComponentFixture<StaffSchedulePlanComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StaffSchedulePlanComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(StaffSchedulePlanComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
