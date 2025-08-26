import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HeaderStaffScheduleComponent } from "./header-staff-schedule.component";

describe("HeaderStaffScheduleComponent", () => {
	let component: HeaderStaffScheduleComponent;
	let fixture: ComponentFixture<HeaderStaffScheduleComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [HeaderStaffScheduleComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(HeaderStaffScheduleComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
