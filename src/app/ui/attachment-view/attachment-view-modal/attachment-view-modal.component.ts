import { NgxDocViewerModule } from "ngx-doc-viewer";
import SwiperCore, {
	A11y,
	Autoplay,
	Controller,
	Navigation,
	Pagination,
	Scrollbar,
	Swiper,
	SwiperOptions,
	Thumbs,
	Virtual,
	Zoom
} from "swiper";

import { CommonModule } from "@angular/common";
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Inject, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";

/* install Swiper components */
SwiperCore.use([Navigation, Pagination, Scrollbar, A11y, Virtual, Zoom, Autoplay, Thumbs, Controller]);

@Component({
	selector: "app-attachment-view-modal",
	standalone: true,
	imports: [CommonModule, ModalComponent, NgxDocViewerModule, TranslocoModule],
	templateUrl: "./attachment-view-modal.component.html",
	styleUrls: ["./attachment-view-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" }]
})
export class AttachmentViewModalComponent extends BaseComponent implements AfterViewInit {
	@ViewChild("swiperContainer") swiperContainer: ElementRef;
	@ViewChild("swiperPagination") swiperPagination: ElementRef;
	@ViewChild("swiperPrevButton") swiperPrevButton: ElementRef;
	@ViewChild("swiperNextButton") swiperNextButton: ElementRef;
	currentAttachment: SwiperItemViewModel;

	constructor(
		private changeDetectorRef: ChangeDetectorRef,
		@Inject(MAT_DIALOG_DATA)
		public data: { attachments: SwiperItemViewModel[]; swiperOptions: SwiperOptions; showPrint: boolean }
	) {
		super();
	}

	ngAfterViewInit(): void {
		const swiper = new Swiper(this.swiperContainer.nativeElement, {
			...this.data.swiperOptions,
			pagination: {
				el: this.swiperPagination.nativeElement
			},
			navigation: {
				nextEl: this.swiperNextButton.nativeElement,
				prevEl: this.swiperPrevButton.nativeElement
			},
			on: {
				slideChange: swiperObject => {
					this.currentAttachment = this.data.attachments[swiperObject.realIndex];
				},
				init: swiperObject => {
					this.currentAttachment = this.data.attachments[swiperObject.realIndex];
				}
			}
		});
		this.changeDetectorRef.detectChanges();
	}

	printDocument() {
		const content: any = window.document?.getElementById(this.currentAttachment.id)?.outerHTML;
		if (!content) {
			return;
		}
		const newWin = window.open("");
		if (newWin) {
			newWin.document.write("<title>Document</title>");
			newWin.document.write(content);
			const newWinImg: any =
				newWin.document.querySelector(`[title="${this.currentAttachment.titleText}"]`) ||
				newWin.document.getElementById(this.currentAttachment.id);
			newWinImg.style.width = "100%";
			newWinImg.style.height = "100%";
			newWinImg.style.objectFit = "contain";
			setTimeout(function () {
				newWin.onafterprint = newWin.close;
				newWin.print();
			}, 500);
		}
	}
}
