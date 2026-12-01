import { ComponentFixture, TestBed } from "@angular/core/testing";

import { EmergencyNumberComponent } from "./emergency-number.component";

describe("EmergencyNumberComponent", () => {
	let component: EmergencyNumberComponent;
	let fixture: ComponentFixture<EmergencyNumberComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmergencyNumberComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(EmergencyNumberComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
