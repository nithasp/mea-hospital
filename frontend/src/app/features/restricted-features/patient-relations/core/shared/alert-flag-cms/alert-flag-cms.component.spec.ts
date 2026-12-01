import { ComponentFixture, TestBed } from "@angular/core/testing";

import { AlertFlagCmsComponent } from "./alert-flag-cms.component";

describe("AlertTextComponent", () => {
	let component: AlertFlagCmsComponent;
	let fixture: ComponentFixture<AlertFlagCmsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AlertFlagCmsComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(AlertFlagCmsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
