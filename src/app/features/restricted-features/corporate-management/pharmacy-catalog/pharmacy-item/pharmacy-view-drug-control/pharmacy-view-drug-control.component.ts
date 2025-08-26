import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { IBucketAttachment } from "@shared/models/interfaces/http/IBucketAttachment";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { MatDialog } from "@angular/material/dialog";
import { FilePreviewModalComponent } from "./file-preview-modal/file-preview-modal.component";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";

@Component({
	selector: "app-pharmacy-view-drug-control",
	templateUrl: "./pharmacy-view-drug-control.component.html",
	styleUrls: ["./pharmacy-view-drug-control.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }],
	imports: [
		CommonModule,
		TranslocoModule,
		IsEmptyPipe,
		ChipStatusComponent,
		ChipSetComponent,
		CardInnerComponent,
		ButtonComponent,
		IconComponent
	]
})
export class PharmacyViewDrugControlComponent implements OnChanges {
	@Input() viewModalData: CorpPharmacyItemViewModel;

	public dueFileDetails: any;
	public statusEnum = StatusEnum;

	constructor(private matDialog: MatDialog) {}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["viewModalData"]) {
			this.dueFileDetails = this.viewModalData.images_obj.filter((file: IBucketAttachment) => file.type === "due")[0];
		}
	}

	previewImage() {
		this.matDialog.open(FilePreviewModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			panelClass: "image_preview",
			data: {
				id: this.dueFileDetails.id,
				file_name: this.dueFileDetails.file_name,
				type: "application/image",
				fileInfo: this.dueFileDetails
			}
		});
	}
}
