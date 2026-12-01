import { ComponentFixture, TestBed } from "@angular/core/testing";

import { IncomeTypeComponent } from "./income-type.component";

describe("IncomeTypeComponent", () => {
	let component: IncomeTypeComponent;
	let fixture: ComponentFixture<IncomeTypeComponent>;

	beforeEach(() => {
		TestBed.configureTestingModule({
			declarations: [IncomeTypeComponent]
		});
		fixture = TestBed.createComponent(IncomeTypeComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
