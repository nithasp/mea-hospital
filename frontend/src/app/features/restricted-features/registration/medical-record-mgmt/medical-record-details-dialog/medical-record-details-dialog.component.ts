import { ChangeDetectionStrategy, Component, Inject, ViewEncapsulation } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MedicalRecordDocStatusEnum } from "@shared/enums/medical-record-doc-status.enum";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";

@Component({
	selector: "app-medical-record-details-dialog",

	templateUrl: "./medical-record-details-dialog.component.html",
	styleUrls: ["./medical-record-details-dialog.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }],
	encapsulation: ViewEncapsulation.None
})
export class MedicalRecordDetailsDialogComponent extends BaseComponent {
  public MedicalRecordDocStatusEnum = MedicalRecordDocStatusEnum;
	constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: {
			status: MedicalRecordDocStatusEnum;
			patient: any;
			medicalRecord: MedicalRecordViewModel;
			isCompleteTab: boolean;
		}
	) {
		super();
	}

	onPrintMedicalInfo() {
		const content = document.getElementById("requestInfoPrint")?.outerHTML;

		const newWin = window.open("");
		if (newWin) {
			newWin.document.write("<title>Document</title>");
			newWin.document.write(content as string);
			setTimeout(function () {
				newWin.onafterprint = newWin.close;
				newWin.print();
			}, 500);
		}
	}
}
