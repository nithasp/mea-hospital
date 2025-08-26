import { catchError, finalize, Observable, of, tap } from "rxjs";

import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogModule } from "@angular/material/dialog";
import { MatTabsModule } from "@angular/material/tabs";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { IOrImageObj, ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { OpdOrRequestModuleEnum } from "@shared/enums/opd-or-request-module.enum";
import { TranslocoModule } from "@jsverse/transloco";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { FileUploadPdfImageComponent } from "@shared/components/wrapper/file-upload-pdf-image/file-upload-pdf-image.component";
import { OpdOrRequestOperationEnum } from "@shared/enums/opd-or-request-operation.enum";

@Component({
	selector: "app-or-reviews-view-note",
	templateUrl: "./or-reviews-view-note.component.html",
	styleUrls: ["./or-reviews-view-note.component.scss"],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		ModalComponent,
		MatDialogModule,
		TabLinksModule,
		CardComponent,
		MatTabsModule,
		LoaderContentComponent,
		UpdateAtInfoV2Component,
		FileUploadPdfImageComponent
	]
})
export class OrReviewsViewNoteComponent extends BaseComponent {
	protected isLoading: boolean = false;
	protected _tabMap: Map<
		OpdOrRequestModuleEnum,
		{
			label: string;
			stage: Map<OpdOrRequestOperationEnum, Array<IOrImageObj>>;
		}
	> = new Map();
	protected updatedAt: string;
	protected updatedBy: string;

	protected readonly OpdOrRequestOperationEnum = OpdOrRequestOperationEnum;
  protected readonly TabLabelEnum = TabLabelEnum;

	constructor(
		private utilityService: UtilityService,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private sharedService: SharedWrapperService,
		@Inject(MAT_DIALOG_DATA) private data: ORReviewsViewModel,
		private cdr: ChangeDetectorRef
	) {
		super();

		this._tabMap.set(OpdOrRequestModuleEnum.SURGEON, {
			label: TabLabelEnum.SURGEON_NOTE,
			stage: new Map()
		});
		this._tabMap.set(OpdOrRequestModuleEnum.ANESTHETIST, {
			label: TabLabelEnum.ANESTHETIST_NOTE,
			stage: new Map()
		});
		this._tabMap.set(OpdOrRequestModuleEnum.NURSE, {
			label: TabLabelEnum.NURSE_NOTE,
			stage: new Map()
		});

		this._getOrReviewImages();
	}

	public getImage(itemID: number) {
		return this.sharedService.getDocuments("application/image", `bucket/${itemID}`);
	}

	get tabs() {
		return this._tabMap.values();
	}

	private _getOrReviewImages(): void {
		this.isLoading = true;

		this.orPatientListWrapperService
			.getORReviewById(this.data.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this.cdr.markForCheck();
				}),
				catchError(err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);

					throw err;
				})
			)
			.subscribe(res => {
				this.updatedAt = res.updated_at ?? "";
				this.updatedBy = res.updated_by_name ?? "";

				for (const imageData of res.images_obj ?? []) {
					const currentValue: Array<IOrImageObj> = this._tabMap.get(imageData.module)?.stage.get(imageData.type) ?? [];

					this._tabMap.get(imageData.module)?.stage.set(imageData.type, [...currentValue, imageData]);
				}
			});
	}
}

enum TabLabelEnum {
	SURGEON_NOTE = "surgeon_note",
	ANESTHETIST_NOTE = "anesthetist_note",
	NURSE_NOTE = "nurse_note"
}
