import { ComponentFixture, TestBed } from "@angular/core/testing";

import { PrintRequestedComponent } from "./print-requested.component";

describe("PrintRequestedComponent", () => {
	let component: PrintRequestedComponent;
	let fixture: ComponentFixture<PrintRequestedComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PrintRequestedComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(PrintRequestedComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
