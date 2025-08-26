import { HeightWeightBmiComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/height-weight-bmi/height-weight-bmi.component";

import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("HeightWeightBmiComponent", () => {
	let component: HeightWeightBmiComponent;
	let fixture: ComponentFixture<HeightWeightBmiComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [HeightWeightBmiComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(HeightWeightBmiComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
