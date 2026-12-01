import { ComponentFixture, TestBed } from "@angular/core/testing";

import { InputPhonegroupCmsComponent } from "./input-phonegroup-cms.component";

describe("InputPhonegroupComponent", () => {
	let component: InputPhonegroupCmsComponent;
	let fixture: ComponentFixture<InputPhonegroupCmsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InputPhonegroupCmsComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(InputPhonegroupCmsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
