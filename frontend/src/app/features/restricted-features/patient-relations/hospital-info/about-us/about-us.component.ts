/* eslint-disable prettier/prettier */
import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { base64ToUrl } from "@shared/functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CmsHttpService } from "@shared/services/local-services/http/cms-http.service";

import { AboutUsContent, PageResponse } from "../../core/models/pages";
import { FormatdateService } from "../../core/services/formatdate.service";

@Component({
	selector: "app-about-us",
	templateUrl: "./about-us.component.html",
	styleUrls: ["./about-us.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class AboutUsComponent implements OnInit {
	private baseUrl = APP_SETTINGS.api_url;
	private nodeAPiPrefix = APP_SETTINGS.node_api_prefix;

	aboutUsContent!: string;
	isLoading = false;
	selectedFilePath?: string;
	existingImagePath?: string;
	aboutUsFormGroup!: FormGroup;
	lastUpdatedDate: string;
	richTextContent: string;
	hasUploadError: boolean = false;

	constructor(
		private pageContentService: CmsHttpService,
		private formBuilder: FormBuilder,
		private cdRef: ChangeDetectorRef,
		private fmd: FormatdateService,
		private utilityService: UtilityService,
		public sharedWrapperService: SharedWrapperService
	) {
	}

	ngOnInit(): void {
		this.getPageContent("ABOUT_US");
		this.aboutUsFormGroup = this.formBuilder.group({
			content: [""],
			cover_img: [""],
			cover_img_local: [""],
			new_cover_img: [""]
		});
	}

	getPageContent(pageName: string): void {
		this.pageContentService.getPageContent(pageName).subscribe((response: PageResponse) => {
			if (response.status.code === 1000) {
				const content = response.data.content as AboutUsContent;
				this.generateImageUrl(content.cover_img);
				this.aboutUsFormGroup.patchValue({
					content: content.content
				});
				this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
			}
		});
	}

	generateImageUrl(image_url: string) {
		this.sharedWrapperService.getCmsFile(image_url).pipe().subscribe({
			next: res => {
				const url = base64ToUrl(res as string);
				this.aboutUsFormGroup.patchValue({
					cover_img_local: url
				});
				this.existingImagePath = url;
			},
			error: err => {
				console.log("error is", err);
			}
		});
	}

	updateAboutUsContent(): void {
		if (this.aboutUsFormGroup.valid) {
			const formValue = this.aboutUsFormGroup.value;
			const payload = {
				...formValue,
				title: "About Us"
			};
			delete payload.cover_img_local;
			delete payload.cover_img;
			if (formValue.new_cover_img) {
				payload.cover_img = formValue.new_cover_img;
				delete payload.new_cover_img;
			}
			this.pageContentService.updatePageContent("ABOUT_US", payload).subscribe((response: PageResponse) => {
				if (response.status.code === 1000) {
					this.utilityService.showSnackBarCloseLabel("Update successful!");
					this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
					this.cdRef.detectChanges();
				} else {
					console.log("Error saving data:", response.status.code);
				}
			});
		}
	}

	onRichTextChange(content: string) {
		this.richTextContent = content;
	}

	UploadApiUrl = `cms/page/ABOUT_US/upload-image`;

	handleImageUploaded(event: { imagePath: string; imageId: string, sourcePath: string }): void {
		this.hasUploadError = false;
		this.aboutUsFormGroup.patchValue({ cover_img: event.imagePath, new_cover_img: event.sourcePath });
		this.cdRef.detectChanges();
	}

	handleUploadError() {
		this.hasUploadError = true;
	}
}
