import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HospitalInfoLayoutComponent } from "./hospital-info-layout.component";

describe("HospitalInfoLayoutComponent", () => {
	let component: HospitalInfoLayoutComponent;
	let fixture: ComponentFixture<HospitalInfoLayoutComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [HospitalInfoLayoutComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(HospitalInfoLayoutComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
