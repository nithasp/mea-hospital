import { ChangeDetectorRef, Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";

@Component({
	selector: "app-card-reader-patient-not-found",
	templateUrl: "./card-reader-patient-not-found.component.html",
	styleUrls: ["./card-reader-patient-not-found.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class CardReaderPatientNotFoundComponent extends BaseComponent {
	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private cdr: ChangeDetectorRef,
		private matDialogRef: MatDialogRef<CardReaderPatientNotFoundComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: { cardData: CardReaderDecodedDataViewModel }
	) {
		super();
	}

	onAddNewPatient() {
		this.matDialogRef.close({ addNew: true, tryAgain: false });
	}

	onClose(isclose: boolean) {
		this.matDialogRef.close({ addNew: false, tryAgain: false });
	}

	onTryAgain() {
		this.matDialogRef.close({ addNew: false, tryAgain: true });
	}
}
