import { ComponentFixture, TestBed } from "@angular/core/testing";

import { PrintDialogsComponent } from "./print-dialogs.component";

describe("PrintDialogsComponent", () => {
	let component: PrintDialogsComponent;
	let fixture: ComponentFixture<PrintDialogsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [PrintDialogsComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(PrintDialogsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
