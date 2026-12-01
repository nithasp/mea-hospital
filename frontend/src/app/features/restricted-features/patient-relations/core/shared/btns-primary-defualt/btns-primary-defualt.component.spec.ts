import { ComponentFixture, TestBed } from "@angular/core/testing";

import { BtnsPrimaryDefualtComponent } from "./btns-primary-defualt.component";

describe("BtnsPrimaryDefualtComponent", () => {
	let component: BtnsPrimaryDefualtComponent;
	let fixture: ComponentFixture<BtnsPrimaryDefualtComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BtnsPrimaryDefualtComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(BtnsPrimaryDefualtComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
