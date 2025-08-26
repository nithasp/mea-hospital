import { ComponentFixture, TestBed } from "@angular/core/testing";

import { ScheduleListsComponent } from "./schedule-lists.component";

describe("ScheduleListsComponent", () => {
	let component: ScheduleListsComponent;
	let fixture: ComponentFixture<ScheduleListsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ScheduleListsComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(ScheduleListsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
