import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HeaderStationScheduleComponent } from "./header-station-schedule.component";

describe("HeaderStationScheduleComponent", () => {
	let component: HeaderStationScheduleComponent;
	let fixture: ComponentFixture<HeaderStationScheduleComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [HeaderStationScheduleComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(HeaderStationScheduleComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
