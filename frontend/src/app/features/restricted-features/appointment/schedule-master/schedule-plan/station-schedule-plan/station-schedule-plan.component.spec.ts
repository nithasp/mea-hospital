import { ComponentFixture, TestBed } from "@angular/core/testing";

import { StationSchedulePlanComponent } from "./station-schedule-plan.component";

describe("StationSchedulePlanComponent", () => {
	let component: StationSchedulePlanComponent;
	let fixture: ComponentFixture<StationSchedulePlanComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [StationSchedulePlanComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(StationSchedulePlanComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
