import { SharedModule } from "src/app/features/restricted-features/patient-relations/core/shared/shared.module";

import { CommonModule } from "@angular/common";
import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogModule } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";

@Component({
	standalone: true,
	selector: "app-image-viewer",
	templateUrl: "./image-viewer.component.html",
	styleUrls: ["./image-viewer.component.scss"],
	imports: [
		CommonModule,
		TranslocoModule,
		ModalComponent,
		DialogComponent,
		ButtonComponent,
		MatDialogModule,
		TranslocoModule,
		SharedModule,
		CardComponent,
		BlockInfoComponent
	],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ImageViewerComponent {
	public isLoading = false;

	constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}
}
