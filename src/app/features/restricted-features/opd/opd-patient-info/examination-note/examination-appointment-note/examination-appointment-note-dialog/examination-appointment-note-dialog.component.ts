import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-examination-appointment-note-dialog",
	templateUrl: "./examination-appointment-note-dialog.component.html",
	styleUrls: ["./examination-appointment-note-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ExaminationAppointmentNoteDialogComponent extends BaseComponent implements OnInit {
	constructor(@Inject(MAT_DIALOG_DATA) public data: { appointmentNote: string }) {
		super();
	}

	ngOnInit() {
		if (this.data) {
			this.data.appointmentNote;
		}
	}
}
