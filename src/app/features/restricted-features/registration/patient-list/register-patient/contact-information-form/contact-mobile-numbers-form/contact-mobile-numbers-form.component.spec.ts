import { ComponentFixture, TestBed } from "@angular/core/testing";

import { ContactMobileNumbersFormComponent } from "./contact-mobile-numbers-form.component";

describe("ContactMobileNumbersFormComponent", () => {
	let component: ContactMobileNumbersFormComponent;
	let fixture: ComponentFixture<ContactMobileNumbersFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ContactMobileNumbersFormComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(ContactMobileNumbersFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
