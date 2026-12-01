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
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IStatus } from "../../../core/interfaces/http/IStatus";
import { ArticleForm, ArticleFormModel } from "../../../core/models/forms/article.form";
import { ArticlePayload } from "../../../core/models/payloads/article.payload";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";
import { convertBuddhistDateTimeToUTCFormat } from "@shared/functions";
import { uploadMultipleImgUrl } from "../../../core/master-data";
import { IMemberLevelList } from "../../../core/interfaces/http/ISetting";

@Component({
	selector: "app-article-info",
	templateUrl: "./article-info.component.html",
	styleUrls: ["./article-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class ArticleInfoComponent extends BaseComponent implements OnInit {
	formGroupArticle: FormGroup<ArticleForm>;
	statusOptions: AutoCompleteOption<IStatus>[] = [];
	// settingMemberLevelList: any = [
	// 	{
	// 		id: "all",
	// 		value: "ทั้งหมด",
	// 		thaiValue: "ทั้งหมด",
	// 		data: {
	// 			id: "all",
	// 			status: "ทั้งหมด"
	// 		}
	// 	}
	// ];
	settingMemberLevelList: any = [];
	isProcessing = false;
	isViewMode: boolean = false;
	isEditMode: boolean = false;
	uploadMultipleImgUrl: string = "";
	pictureImages: ImageMutiList[] = [];

	editorConfig: StringMap = {
		toolbar: [
			["bold", "italic", "underline"] // toggled buttons
		]
	};

	classRoomId: string | null = null;
	hasClassRoomDetail: boolean = false;
	isDisabledDateAndTime: any = false;
	isDisabledFlag: boolean = false;
	isFirstRender: boolean = true;

	settingMemberLevelListFilter: any = {
		page: 1,
		per_page: -1,
		search_word: "",
		search_in: ""
	};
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
		this.formGroupArticle = this.fb.group<ArticleForm>(new ArticleForm());
		this.uploadMultipleImgUrl = uploadMultipleImgUrl;
		this.handleRouteData();
		this.handleParams();
		this.getStatusList();
		this.getSettingMemberLevelList();
		this.getClassRoomDetail();
		this.onChangeFlag();
		this.onChangeDetail();
	}

	selectionChangedMemberLevelList(e: any) {
		// console.log(e)
		// const hasAllId = e.some((item: any) => item.id === "all");
		// if(hasAllId) {
		//   const allItems = this.settingMemberLevelList.map((i: any) => i.id);
		//   this.formGroupArticle.controls.level.setValue(allItems)
		//   console.log('allItems', allItems)
		// }
		// console.log('hasAllId', hasAllId)
	}
	selectionChipRemovedMemberLevelList(e: any) {
		// console.log(e)
		// const hasAllId = e.some((item: any) => item.id === "all");
		// if(hasAllId) {
		//   const allItems = this.settingMemberLevelList.map((i: any) => i.id);
		//   this.formGroupArticle.controls.level.setValue(allItems)
		//   console.log('allItems', allItems)
		// }
		// console.log('hasAllId', hasAllId)
	}
	onChangeDetail() {
		this.formGroupArticle.controls.detail.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value === "<p><br></p>" || value === null) {
				this.formGroupArticle.controls.detail.setErrors({ required: true });
			} else {
				this.formGroupArticle.controls.detail.markAllAsTouched();
			}
		});
	}

	onChangeFlag() {
		if (!this.isViewMode) {
			this.formGroupArticle.controls.flag.valueChanges.pipe(this.pickUntil()).subscribe(value => {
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
			this.formGroupArticle.controls.start_date.clearValidators();
			this.formGroupArticle.controls.start_date.reset();
			this.formGroupArticle.controls.start_publish_time.clearValidators();
			this.formGroupArticle.controls.start_publish_time.reset();
			this.formGroupArticle.controls.end_date.clearValidators();
			this.formGroupArticle.controls.end_date.reset();
			this.formGroupArticle.controls.end_publish_time.clearValidators();
			this.formGroupArticle.controls.end_publish_time.reset();
		} else {
			this.isDisabledDateAndTime = false;
			this.formGroupArticle.controls.start_date.addValidators([Validators.required]);
			this.formGroupArticle.controls.start_date.reset();
			this.formGroupArticle.controls.start_publish_time.addValidators([Validators.required]);
			this.formGroupArticle.controls.start_publish_time.reset();
			this.formGroupArticle.controls.end_date.addValidators([Validators.required]);
			this.formGroupArticle.controls.end_date.reset();
			this.formGroupArticle.controls.end_publish_time.addValidators([Validators.required]);
			this.formGroupArticle.controls.end_publish_time.reset();
		}
		this.formGroupArticle.controls.start_date.updateValueAndValidity();
		this.formGroupArticle.controls.start_publish_time.updateValueAndValidity();
		this.formGroupArticle.controls.end_date.updateValueAndValidity();
		this.formGroupArticle.controls.end_publish_time.updateValueAndValidity();
	}
	getStatusList() {
		this.healthCareWrapperService
			.getStatusList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.statusOptions = response;

					console.log("this.statusOptions", this.statusOptions);
				}
			});
	}
	getSettingMemberLevelList() {
		this.healthCareWrapperService
			.getSettingMemberLevelList(this.settingMemberLevelListFilter)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					// const settingMemberLevelItems = response.items.map(i => {
					// 	return {
					// 		id: i.id,
					// 		value: i.name,
					// 		thaiValue: i.name,
					// 		data: {
					// 			id: i.id,
					// 			status: i.name
					// 		}
					// 	};
					// });
					// this.settingMemberLevelList.push(...settingMemberLevelItems)

					this.settingMemberLevelList = response.items.map(i => {
						return {
							id: i.id,
							value: i.name,
							thaiValue: i.name,
							data: {
								id: i.id,
								status: i.name
							}
						};
					});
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
						this.formGroupArticle.patchValue(ArticleFormModel.mapFromViewModel(response as any));
						this.pictureImages = response.items.map(e => ({
							id: e.id,
							imagePath: e.pathFile,
							imageId: 0,
							errorMessage: ""
						}));
						this.isDisabledDateAndTime = this.formGroupArticle.controls.flag.value;
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	handleImageUploaded(event: ImageMutiList[]): void {
		console.log("event", event);
		this.pictureImages = event;
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/health-library/article"]);
	}

	isVerifyImgTag() {
		const imgTagRegex = /<\s*img[^>]*src\s*=\s*(['"])(.*?)\1[^>]*>/g;
		const matches = this.formGroupArticle.controls.detail.value?.match(imgTagRegex);
		if (matches) {
			return true;
		}
		return false;
	}

	isDetailError() {
		return this.formGroupArticle.controls.detail?.touched && this.formGroupArticle.controls.detail.errors?.["required"];
	}

	handleClickSave() {
		this.formGroupArticle.markAllAsTouched();

		if (this.formGroupArticle.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกรายระเอียดให้ครบถ้วน");
			return;
		}
		if (this.isVerifyImgTag()) {
			this.utilityService.displayErrorSnackbarWithMessage("ไม่อนุญาตให้แนบรูปภาพหรือไฟล์ใดๆ ในการกรอกรายละเอียด");
			return;
		}
		let payload: any = ArticlePayload.mapFromFormModel(
			this.formGroupArticle.getRawValue() as ArticleFormModel,
			ArticleTypeEnum.ARTICLE
		);
		payload.mapPicture(this.pictureImages);
		payload = {
			...payload,
			flag: this.isDisabledDateAndTime ? 1 : 2,
			start_date: this.isDisabledDateAndTime
				? null
				: convertBuddhistDateTimeToUTCFormat(this.formGroupArticle.controls.start_date.getRawValue()),
			end_date: this.isDisabledDateAndTime
				? null
				: convertBuddhistDateTimeToUTCFormat(this.formGroupArticle.controls.end_date.getRawValue())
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
						this.utilityService.showSnackBarCloseLabel("Article updated successfully");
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
						this.utilityService.showSnackBarCloseLabel("Article added successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}
}
