import { ComponentFixture, TestBed } from "@angular/core/testing";

import { InputTextCmsComponent } from "./input-text-cms.component";

describe("InputTextCmsComponent", () => {
	let component: InputTextCmsComponent;
	let fixture: ComponentFixture<InputTextCmsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InputTextCmsComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(InputTextCmsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
