import { ComponentFixture, TestBed } from "@angular/core/testing";

import { InputSelectCmsComponent } from "./input-select-cms.component";

describe("InputSelectCmsComponent", () => {
	let component: InputSelectCmsComponent;
	let fixture: ComponentFixture<InputSelectCmsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InputSelectCmsComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(InputSelectCmsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
