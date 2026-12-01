import { ComponentFixture, TestBed } from "@angular/core/testing";

import { EquipmentSchedulePlanComponent } from "./equipment-schedule-plan.component";

describe("EquipmentSchedulePlanComponent", () => {
	let component: EquipmentSchedulePlanComponent;
	let fixture: ComponentFixture<EquipmentSchedulePlanComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EquipmentSchedulePlanComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(EquipmentSchedulePlanComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
