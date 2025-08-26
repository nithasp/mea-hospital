import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { MatTabsModule } from "@angular/material/tabs";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { ImagePreviewComponent } from "../../image-preview/image-preview.component";

interface Image {
	src: string;
}

@Component({
	selector: "app-or-reviews-view-note-popup",
	templateUrl: "./or-reviews-view-note-popup.component.html",
	styleUrls: ["./or-reviews-view-note-popup.component.scss"],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		ButtonComponent,
		IconComponent,
		ModalComponent,
		MatDialogModule,
		TabLinksModule,
		CardComponent,
		ImagePreviewComponent,
		MatTabsModule
	]
})
export class OrReviewsViewNotePopupComponent extends BaseComponent implements OnInit {
	constructor(
		private matDialogRef: MatDialogRef<OrReviewsViewNotePopupComponent>,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef,
		@Inject(MAT_DIALOG_DATA)
		public data: any
	) {
		super();
		this.activeImages = this.surgeonImages;
	}

	isProcessing = false;

	// public images = [
	// 	{ src: "https://picsum.photos/250/250/?image=110" },
	// 	{ src: "https://picsum.photos/250/250/?image=58" },
	// 	{ src: "https://picsum.photos/250/250/?image=76" },
	// 	{ src: "https://picsum.photos/250/250/?image=61" },
	// 	{ src: "https://picsum.photos/250/250/?image=64" },
	// 	{ src: "https://picsum.photos/250/250/?image=71" },
	// 	{ src: "https://picsum.photos/250/250/?image=65" }
	// ];

	surgeonImages: Image[] = [
		{ src: "https://picsum.photos/id/237/200/300" },
		{ src: "https://picsum.photos/id/238/200/300" }
	];
	anesthetistImages: Image[] = [
		{ src: "https://picsum.photos/id/239/200/300" },
		{ src: "https://picsum.photos/id/240/200/300" }
	];
	nurseImages: Image[] = [
		{ src: "https://picsum.photos/id/241/200/300" },
		{ src: "https://picsum.photos/id/242/200/300" }
	];

	currentlySelected: number = 0;
	activeImages: Image[] = [];
	activeTab: string = "surgeon";

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit(): void {}

	setActiveTab(tab: string, event?: MouseEvent): void {
		if (event) {
			event.preventDefault();
			event.stopPropagation(); // Prevent the event from bubbling up
		}

		this.activeTab = tab;
		this.switchTabs(tab);
		// this.currentlySelected = 0;
		// this.cdr.markForCheck();
	}

	private switchTabs(tab: string): void {
		switch (tab) {
			case "surgeon":
				this.activeImages = this.surgeonImages;
				break;
			case "anesthetist":
				this.activeImages = this.anesthetistImages;
				break;
			case "nurse":
				this.activeImages = this.nurseImages;
				break;
		}
	}

	submitHandler() {
		this.isProcessing = true;

		setTimeout(() => {
			this.isProcessing = false;
		}, 1000);
	}

	submitHandlerTemplate() {
		setTimeout(() => {
			this.isProcessing = false;
		}, 1000);
	}

	cancelHandler() {
		console.log("Default Cancel clicked");
	}

	updateCurrentlySelected(index: number): void {
		this.currentlySelected = index;
		this.cdr.markForCheck();
	}

	public next(): void {
		if (this.currentlySelected < this.activeImages.length - 1) {
			this.currentlySelected++;
			this.cdr.markForCheck();
		}
	}

	public prev(): void {
		if (this.currentlySelected > 0) {
			this.currentlySelected--;
			this.cdr.markForCheck();
		}
	}
}
