import { ComponentFixture, TestBed } from "@angular/core/testing";

import { MedicalPackageListComponent } from "./medical-package-list.component";

describe("MedicalPackageListComponent", () => {
	let component: MedicalPackageListComponent;
	let fixture: ComponentFixture<MedicalPackageListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MedicalPackageListComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(MedicalPackageListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
