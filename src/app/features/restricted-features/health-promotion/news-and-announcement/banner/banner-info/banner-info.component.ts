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

import { IStatus } from "../../../core/interfaces/http/IStatus";
import { BannerForm, BannerFormModel } from "../../../core/models/forms/banner.form";
import { BannerPayload } from "../../../core/models/payloads/banner.payload";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";
import { uploadMultipleImgUrl } from "../../../core/master-data";

@Component({
  selector: 'app-banner-info',
  templateUrl: './banner-info.component.html',
  styleUrls: ['./banner-info.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class BannerInfoComponent extends BaseComponent implements OnInit {
	formGroupBanner: FormGroup<BannerForm>;
	statusOptions: AutoCompleteOption<IStatus>[] = [];
	isProcessing = false;
	isViewMode: boolean = false;
	isEditMode: boolean = false;
	uploadMultipleImgUrl: string = "";
  isSingleUploadImage: boolean = true;
	pictureImages: ImageMutiList[] = [];

	classRoomId: string | null = null;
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
		this.formGroupBanner = this.fb.group<BannerForm>(new BannerForm());
    this.uploadMultipleImgUrl = uploadMultipleImgUrl;
		this.handleRouteData();
		this.handleParams();
		this.getStatusList();
		this.getClassRoomDetail();
		this.onChangeFlag();
	}

	onChangeFlag() {
		if (!this.isViewMode) {
			this.formGroupBanner.controls.flag.valueChanges.pipe(this.pickUntil()).subscribe(value => {
				if (!this.isEditMode) {
					this.resetDateTime(value);
				} else {
					if (!this.isFirstRender) {
						this.resetDateTime(value);
					} else {
						this.isFirstRender = false;
					}
				}
			});
		}
	}

	resetDateTime(value: boolean | null) {
		if (value) {
			this.isDisabledDateAndTime = true;
			this.formGroupBanner.controls.start_date.clearValidators();
			this.formGroupBanner.controls.start_date.reset();
			this.formGroupBanner.controls.start_publish_time.clearValidators();
			this.formGroupBanner.controls.start_publish_time.reset();
			this.formGroupBanner.controls.end_date.clearValidators();
			this.formGroupBanner.controls.end_date.reset();
			this.formGroupBanner.controls.end_publish_time.clearValidators();
			this.formGroupBanner.controls.end_publish_time.reset();
		} else {
			this.isDisabledDateAndTime = false;
			this.formGroupBanner.controls.start_date.addValidators([Validators.required]);
			this.formGroupBanner.controls.start_date.reset();
			this.formGroupBanner.controls.start_publish_time.addValidators([Validators.required]);
			this.formGroupBanner.controls.start_publish_time.reset();
			this.formGroupBanner.controls.end_date.addValidators([Validators.required]);
			this.formGroupBanner.controls.end_date.reset();
			this.formGroupBanner.controls.end_publish_time.addValidators([Validators.required]);
			this.formGroupBanner.controls.end_publish_time.reset();
		}
		this.formGroupBanner.controls.start_date.updateValueAndValidity();
		this.formGroupBanner.controls.start_publish_time.updateValueAndValidity();
		this.formGroupBanner.controls.end_date.updateValueAndValidity();
		this.formGroupBanner.controls.end_publish_time.updateValueAndValidity();
	}
	getStatusList() {
		this.healthCareWrapperService.getStatusList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.statusOptions = response;
			}
		});
	}

	handleRouteData() {
		this.isViewMode = this.route.snapshot.data["isViewMode"];
		this.isEditMode = this.route.snapshot.data["isEditMode"];
	}

	handleParams() {
		this.classRoomId = this.route.snapshot.paramMap.get("classRoomId") || null;
	}

	getClassRoomDetail() {
		if (this.classRoomId) {
			this.healthCareWrapperService
				.getClassRoomDetail(this.classRoomId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.hasClassRoomDetail = true))
				)
				.subscribe({
					next: response => {
						this.formGroupBanner.patchValue(BannerFormModel.mapFromViewModel(response as any));
						this.pictureImages = response.items.map(e => ({
							id: e.id,
							imagePath: e.pathFile,
							imageId: 0,
							errorMessage: ""
						}));
						this.isDisabledDateAndTime = this.formGroupBanner.controls.flag.value;
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	handleImageUploaded(event: ImageMutiList[]): void {
		this.pictureImages = event;
	}

	handleClickBack() {
    this.router.navigate(["health-promotion/news-and-announcement/banner"]);
	}

	isVerifyImgTag() {
		const imgTagRegex = /<\s*img[^>]*src\s*=\s*(['"])(.*?)\1[^>]*>/g;
		const matches = this.formGroupBanner.controls.detail.value?.match(imgTagRegex);
		if (matches) {
			return true;
		}
		return false;
	}

	handleClickSave() {
		this.formGroupBanner.markAllAsTouched();

		if (this.formGroupBanner.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกรายระเอียดให้ครบถ้วน");
			return;
		}
		if (this.isVerifyImgTag()) {
			this.utilityService.displayErrorSnackbarWithMessage("ไม่อนุญาตให้แนบรูปภาพหรือไฟล์ใดๆ ในการกรอกรายละเอียด");
			return;
		}
		let payload: any = BannerPayload.mapFromFormModel(
			this.formGroupBanner.getRawValue() as BannerFormModel,
			ArticleTypeEnum.BANNER
		);
		payload.mapPicture(this.pictureImages);
		payload = {
			...payload,
			flag: this.isDisabledDateAndTime ? 1 : 2,
			start_date: this.isDisabledDateAndTime
				? null
				: convertBuddhistDateTimeToUTCFormat(this.formGroupBanner.controls.start_date.getRawValue()),
			end_date: this.isDisabledDateAndTime
				? null
				: convertBuddhistDateTimeToUTCFormat(this.formGroupBanner.controls.end_date.getRawValue())
		};

		this.isProcessing = true;

		if (this.isEditMode) {
			this.healthCareWrapperService
				.updateClassroom(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("Banner updated successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		} else {
			this.healthCareWrapperService
				.saveClassroom(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isProcessing = false))
				)
				.subscribe({
					next: () => {
						this.utilityService.showSnackBarCloseLabel("Banner added successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}
}
