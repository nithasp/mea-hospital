import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormControl } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-examination-diagnosis-note",
	templateUrl: "./examination-diagnosis-note.component.html",
	styleUrls: ["./examination-diagnosis-note.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ExaminationDiagnosisNoteComponent extends BaseComponent implements OnInit {
	@Input()
	public NoteControl = new FormControl<string | null>(null);

	public shortcutEnum = ShortcutEnum;
	currentPatientVisit: VisitViewModel;
	doctor_note: any;
	public isViewOnly: boolean = false;

	constructor(
		public fb: FormBuilder,
		private activatedRoute: ActivatedRoute,
		private opdRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit() {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.isBillPaid) this.isViewOnly = true;
		});
	}

	clickShortCut(data: any) {
		this.NoteControl.setValue(this.NoteControl.value + data, { emitEvent: true });
	}
}
