import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HeaderEquipmentScheduleComponent } from "./header-equipment-schedule.component";

describe("HeaderEquipmentScheduleComponent", () => {
	let component: HeaderEquipmentScheduleComponent;
	let fixture: ComponentFixture<HeaderEquipmentScheduleComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [HeaderEquipmentScheduleComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(HeaderEquipmentScheduleComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
