import { SwiperOptions } from "swiper";

import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_HEIGHT_FULL, MODAL_WIDTH_FULL } from "@shared/constants/utility";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import { AttachmentViewModalComponent } from "@ui/attachment-view/attachment-view-modal/attachment-view-modal.component";

@Component({
	selector: "app-attachment-view",
	standalone: true,
	imports: [CommonModule],
	templateUrl: "./attachment-view.component.html",
	styleUrls: ["./attachment-view.component.scss"]
})
export class AttachmentViewComponent extends BaseComponent {
	@Input() attachments: SwiperItemViewModel[] = [];
	@Input() showPrint: boolean;
	@Input() styleClass: string = "";
	@Input() showMultiple: boolean = false;
	@Input() swiperOptions: SwiperOptions = {
		slidesPerView: 1,
		spaceBetween: 50,
		navigation: true,
		autoplay: true,
		allowTouchMove: true,
		pagination: { clickable: true },
		zoom: true,
		effect: "fade"
	};
	imgWidth = 200;
	imgHeight = 200;

	constructor(private matDialog: MatDialog) {
		super();
	}

	openAttachmentModal() {
		this.matDialog.open(AttachmentViewModalComponent, {
			panelClass: "full-screen-dialog",
			autoFocus: false,
			height: MODAL_HEIGHT_FULL,
			width: MODAL_WIDTH_FULL,
			data: { attachments: this.attachments, showPrint: this.showPrint }
		});
	}
}
