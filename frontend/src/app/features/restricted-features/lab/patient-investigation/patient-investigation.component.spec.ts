import { ComponentFixture, TestBed } from "@angular/core/testing";

import { PatientInvestigationComponent } from "./patient-investigation.component";

describe("PatientInvestigationComponent", () => {
	let component: PatientInvestigationComponent;
	let fixture: ComponentFixture<PatientInvestigationComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PatientInvestigationComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(PatientInvestigationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
