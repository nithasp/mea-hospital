import { finalize } from "rxjs";
import { StringMap } from "quill";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ImageMutiList } from "@shared/components/wrapper/upload-image/upload-image.component";
import { ArticleTypeEnum } from "@shared/enums/articleType.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { convertBuddhistDateTimeToUTCFormat } from "@shared/functions";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IStatus } from "../../core/interfaces/http/IStatus";

import { FaqForm, FaqFormModel } from "../../core/models/forms/faq.form";
import { FaqPayload } from "../../core/models/payloads/faq.payload";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { uploadMultipleImgUrl } from "../../core/master-data";

@Component({
	selector: "app-mea-chat-bot-info",
	templateUrl: "./mea-chat-bot-info.component.html",
	styleUrls: ["./mea-chat-bot-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class MeaChatBotInfoComponent extends BaseComponent implements OnInit {
	formGroupFaq: FormGroup<FaqForm>;
	statusOptions: AutoCompleteOption<IStatus>[] = [];
	isProcessing = false;
	isViewMode: boolean = false;
	isEditMode: boolean = false;
	uploadMultipleImgUrl: string = "";
	pictureImages: ImageMutiList[] = [];

	faqId: string | number | null = null;
	hasClassRoomDetail: boolean = false;

	isDisabledDateAndTime: any = false;
	isDisabledFlag: boolean = false;

	isFirstRender: boolean = true;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private healthCareWrapperService: HealthCareWrapperService,
		private fb: FormBuilder,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.formGroupFaq = this.fb.group<FaqForm>(new FaqForm());
		this.uploadMultipleImgUrl = uploadMultipleImgUrl;
		this.handleRouteData();
		this.handleParams();
		this.getStatusList();
		this.getFaqDetail();
	}

	getStatusList() {
		this.healthCareWrapperService.getStatusList()
    .pipe(this.pickFirstOrUntil())
    .subscribe({
			next: response => {
				this.statusOptions = response;
			},
      error: err => {
        this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
      }
		});
	}

	handleRouteData() {
		this.isViewMode = this.route.snapshot.data["isViewMode"];
		this.isEditMode = this.route.snapshot.data["isEditMode"];
	}

	handleParams() {
		this.faqId = this.route.snapshot.paramMap.get("faqId") || null;
	}

	getFaqDetail() {
		if (this.faqId) {
			this.healthCareWrapperService
				.getFaqDetail(this.faqId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.hasClassRoomDetail = true))
				)
				.subscribe({
					next: response => {
						this.formGroupFaq.patchValue(FaqFormModel.mapFromViewModel(response as any));
						this.pictureImages = response.picture.map(e => ({
							id: e.id,
							imagePath: e.pathFile,
							imageId: 0,
							errorMessage: ""
						}));
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	handleImageUploaded(event: ImageMutiList[]) {
		this.pictureImages = event;
	}

	handleClickBack() {
		this.router.navigate(["health-promotion/mea-chat-bot"]);
	}

	handleClickSave() {
		this.formGroupFaq.markAllAsTouched();

		if (this.formGroupFaq.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกรายละเอียดให้ครบถ้วน");
			return;
		}

		let payload: any = FaqPayload.mapFromFormModel(this.formGroupFaq.getRawValue() as FaqFormModel);
		payload.mapPicture(this.pictureImages);

		this.isProcessing = true;

		if (this.isEditMode) {
			this.healthCareWrapperService
				.updateFaq(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("FAQ updated successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		} else {
			this.healthCareWrapperService
				.addFaq(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("FAQ added successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}
}
