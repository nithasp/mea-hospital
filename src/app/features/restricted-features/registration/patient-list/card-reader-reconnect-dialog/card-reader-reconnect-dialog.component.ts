import { ChangeDetectorRef, Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { CardReaderDecodedDataViewModel } from "@shared/models/view/card-reader-decoded-data.view";

@Component({
	selector: "app-card-reader-reconnect-dialog",
	templateUrl: "./card-reader-reconnect-dialog.component.html",
	styleUrls: ["./card-reader-reconnect-dialog.component.scss"]
})
export class CardReaderReconnectDialogComponent extends BaseComponent {
	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private cdr: ChangeDetectorRef,
		private matDialogRef: MatDialogRef<CardReaderReconnectDialogComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: { cardData: CardReaderDecodedDataViewModel }
	) {
		super();
	}

	onReconnect() {
		this.matDialogRef.close({ addNew: true, tryAgain: false });
	}

	onClose(isclose: boolean) {
		this.matDialogRef.close({ addNew: false, tryAgain: false });
	}

	onCancel() {
		this.matDialogRef.close({ addNew: false, tryAgain: true });
	}
}
