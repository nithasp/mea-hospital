import { InstitutionSelectionComponent } from "src/app/features/restricted-features/institution-selection/institution-selection.component";

import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("InstitutionSelectionComponent", () => {
	let component: InstitutionSelectionComponent;
	let fixture: ComponentFixture<InstitutionSelectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InstitutionSelectionComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(InstitutionSelectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
