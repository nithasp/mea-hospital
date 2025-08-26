import { ComponentFixture, TestBed } from "@angular/core/testing";

import { MedicalCodeListComponent } from "./medical-code-list.component";

describe("MedicalCodeListComponent", () => {
	let component: MedicalCodeListComponent;
	let fixture: ComponentFixture<MedicalCodeListComponent>;

	beforeEach(() => {
		TestBed.configureTestingModule({
			declarations: [MedicalCodeListComponent]
		});
		fixture = TestBed.createComponent(MedicalCodeListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
