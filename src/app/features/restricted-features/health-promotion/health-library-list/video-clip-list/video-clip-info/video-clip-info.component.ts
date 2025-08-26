import { finalize } from "rxjs";

import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ArticleTypeEnum } from "@shared/enums/articleType.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IStatus } from "../../../core/interfaces/http/IStatus";
import { VideoClipForm, VideoClipFormModel } from "../../../core/models/forms/video-clip.form";
import { VideoClipPayload } from "../../../core/models/payloads/video-clip.payload";
import { HealthCareWrapperService } from "../../../core/services/wrapper/health-care-wrapper.service";
import { convertBuddhistDateTimeToUTCFormat } from "@shared/functions";

@Component({
	selector: "app-video-clip-info",
	templateUrl: "./video-clip-info.component.html",
	styleUrls: ["./video-clip-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class VideoClipInfoComponent extends BaseComponent implements OnInit {
	formGroupVideoClip: FormGroup<VideoClipForm>;
	statusOptions: AutoCompleteOption<IStatus>[] = [];
  settingMemberLevelList: any = [];
	isProcessing = false;
	isViewMode: boolean = false;
	isEditMode: boolean = false;

	previewYoutubeLink: string = "https://img.youtube.com/vi/0.jpg";
	classRoomId: string | null = null;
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
		private fb: FormBuilder,
		private route: ActivatedRoute,
		private healthCareWrapperService: HealthCareWrapperService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngOnInit() {
		this.formGroupVideoClip = this.fb.group<VideoClipForm>(new VideoClipForm());
		this.handleRouteData();
		this.handleParams();
		this.getStatusList();
    this.getSettingMemberLevelList();
		this.onChangePreviewYoutube();
		this.getClassRoomDetail();
		this.onChangeFlag();
	}
	onChangeFlag() {
		if (!this.isViewMode) {
			this.formGroupVideoClip.controls.flag.valueChanges.pipe(this.pickUntil()).subscribe(value => {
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
			this.formGroupVideoClip.controls.start_date.clearValidators();
			this.formGroupVideoClip.controls.start_date.reset();
			this.formGroupVideoClip.controls.start_publish_time.clearValidators();
			this.formGroupVideoClip.controls.start_publish_time.reset();
			this.formGroupVideoClip.controls.end_date.clearValidators();
			this.formGroupVideoClip.controls.end_date.reset();
			this.formGroupVideoClip.controls.end_publish_time.clearValidators();
			this.formGroupVideoClip.controls.end_publish_time.reset();
		} else {
			this.isDisabledDateAndTime = false;
			this.formGroupVideoClip.controls.start_date.addValidators([Validators.required]);
			this.formGroupVideoClip.controls.start_date.reset();
			this.formGroupVideoClip.controls.start_publish_time.addValidators([Validators.required]);
			this.formGroupVideoClip.controls.start_publish_time.reset();
			this.formGroupVideoClip.controls.end_date.addValidators([Validators.required]);
			this.formGroupVideoClip.controls.end_date.reset();
			this.formGroupVideoClip.controls.end_publish_time.addValidators([Validators.required]);
			this.formGroupVideoClip.controls.end_publish_time.reset();
		}
		this.formGroupVideoClip.controls.start_date.updateValueAndValidity();
		this.formGroupVideoClip.controls.start_publish_time.updateValueAndValidity();
		this.formGroupVideoClip.controls.end_date.updateValueAndValidity();
		this.formGroupVideoClip.controls.end_publish_time.updateValueAndValidity();
	}

	getParameterByName(url: string, name: string) {
		name = name.replace(/[[]/, "\\[").replace(/[\]]/, "\\]");
		var regex = new RegExp("[\\?&]" + name + "=([^&#]*)"),
			results = regex.exec(url);
		return results === null ? "" : decodeURIComponent(results[1].replace(/\+/g, " "));
	}

	onChangePreviewYoutube() {
		this.formGroupVideoClip.controls.link_video.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			if (value) {
				const vValue = this.getParameterByName(value, "v");
				const thumnailLink = "https://img.youtube.com/vi/{videoYoutubeId}/0.jpg";
				this.previewYoutubeLink = thumnailLink.replace("{videoYoutubeId}", vValue);
			}
		});
	}

	getStatusList() {
		this.healthCareWrapperService.getStatusList().pipe(this.pickFirstOrUntil()).subscribe({
			next: response => {
				this.statusOptions = response;
			}
		});
	}

  getSettingMemberLevelList() {
		this.healthCareWrapperService
			.getSettingMemberLevelList(this.settingMemberLevelListFilter)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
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
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.formGroupVideoClip.patchValue(VideoClipFormModel.mapFromViewModel(response as any));
						this.isDisabledDateAndTime = this.formGroupVideoClip.controls.flag.value;
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/health-library/video-clip"]);
	}

	handleClickSave() {
		this.formGroupVideoClip.markAllAsTouched();

		if (this.formGroupVideoClip.invalid) {
			return;
		}
		let payload: any = VideoClipPayload.mapFromFormModel(
			this.formGroupVideoClip.getRawValue() as VideoClipFormModel,
			ArticleTypeEnum.VIDEO_CLIP
		);
		payload = {
			...payload,
			flag: this.isDisabledDateAndTime ? 1 : 2,
			start_date: this.isDisabledDateAndTime
				? null
				: convertBuddhistDateTimeToUTCFormat(this.formGroupVideoClip.controls.start_date.getRawValue()),
			end_date: this.isDisabledDateAndTime
				? null
				: convertBuddhistDateTimeToUTCFormat(this.formGroupVideoClip.controls.end_date.getRawValue())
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
						this.utilityService.showSnackBarCloseLabel("Video updated successfully");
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
						this.utilityService.showSnackBarCloseLabel("Video clip added successfully");
						this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}
}
