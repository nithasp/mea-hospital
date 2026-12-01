import { ComponentFixture, TestBed } from "@angular/core/testing";

import { AppointmentNoteDialogComponent } from "./appointment-note-dialog.component";

describe("AppointmentNoteDialogComponent", () => {
	let component: AppointmentNoteDialogComponent;
	let fixture: ComponentFixture<AppointmentNoteDialogComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AppointmentNoteDialogComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(AppointmentNoteDialogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
