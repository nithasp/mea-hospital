/* eslint-disable prettier/prettier */

import { Location } from "@angular/common";
import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { base64ToUrl } from "@shared/functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CmsHttpService } from "@shared/services/local-services/http/cms-http.service";

import { Department, PageResponse, ServicesContent } from "../../../core/models/pages";
import { FormatdateService } from "../../../core/services/formatdate.service";
import { PhoneNumberValidator } from "../../../core/shared/phone-number.validator";

@Component({
	selector: "app-edit-service",
	templateUrl: "./edit-service.component.html",
	styleUrls: ["./edit-service.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class EditServiceComponent extends BaseComponent implements OnInit {
	private baseUrl = APP_SETTINGS.api_url;
	private nodeAPiPrefix = APP_SETTINGS.node_api_prefix;

	cardId!: string;
	serviceForm!: FormGroup;
	title!: string;
	selectedFile: File | undefined;
	filePreview: string | ArrayBuffer | null = null;

	pageContent!: ServicesContent;
	richTextContent: string;
	iconPath: any;
	lastUpdatedDate: any;
	hasUploadError: boolean = false;
	avatarSizeError: boolean = false;

	constructor(private route: ActivatedRoute, private formBuilder: FormBuilder, private departmentService: CmsHttpService, private cms: CmsHttpService, private Location: Location, private fmd: FormatdateService, private utilityService: UtilityService, private cdRef: ChangeDetectorRef, public sharedWrapperService: SharedWrapperService) {
		super();
		this.cardId = this.route.snapshot.paramMap.get("id") ?? "";
	}

	ngOnInit(): void {
		this.cardId = this.route.snapshot.params["id"];
		this.initForm();
		this.fetchPageContent();
	}

	initForm(): void {
		this.serviceForm = this.formBuilder.group({
			title: ["", Validators.required],
			content: [""],
			primaryPhoneNo: ["", [Validators.required, PhoneNumberValidator]],
			optionalPhoneNo: ["", PhoneNumberValidator],
			noted: [""],
			workingHour: [""],
			cover_img: [""],
			icon_src: [""],
			icon_url: [""]
		});
	}

	fetchPageContent(): void {
		this.departmentService.getPageContent("SERVICE").pipe(this.pickFirstOrUntil()).subscribe({
			next: (response: PageResponse) => {
				const servicesContent: ServicesContent = response.data.content as ServicesContent;
				this.pageContent = {
					title: servicesContent.title, department: servicesContent.department.map((department: Department) => ({
						...department, id: department.id.toString()
					}))
				};
				this.patchFormValues();
				this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
			}, error: (error: any) => {
				console.error("Error fetching page content:", error);
			}
		});
	}

	patchFormValues(): void {
		const selectedDepartment = this.pageContent?.department.find(department => department.id === this.cardId);
		if (selectedDepartment) {
			this.serviceForm.patchValue({
				title: selectedDepartment.name,
				content: selectedDepartment.details,
				primaryPhoneNo: selectedDepartment.phone1,
				ExtPhoneNo: selectedDepartment.ext1,
				optionalPhoneNo: selectedDepartment.phone2,
				opExtPhoneNo: selectedDepartment.ext2,
				noted: selectedDepartment.noted,
				workingHour: selectedDepartment.work_time,
				icon_src: selectedDepartment.icon_src,
				icon_url: selectedDepartment.icon_url
			});
			if (selectedDepartment.icon_url) this.generateImageUrl(selectedDepartment.icon_url, "icon");
		}
	}

	generateImageUrl(url: string, imageType: string) {
		this.sharedWrapperService.getCmsFile(url).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				const url = base64ToUrl(res as string);
				if (imageType == "icon") {
					this.filePreview = url;
				} else {
					this.serviceForm.patchValue({ cover_img: url });
					this.cdRef.detectChanges();
				}
			}, error: err => {
				console.log("error is", err);
			}
		});
	}

	onSubmit(): void {
		console.log("this.serviceForm.valid", this.serviceForm.valid);
		this.serviceForm.markAllAsTouched();
		if (!this.serviceForm.valid) {
			this.utilityService.displayErrorSnackbarWithMessage("Please fill in all the required fields.");
			return;
		}
		const formData = this.serviceForm.value;
		const updatedDepartment: Department = {
			id: this.cardId,
			ext1: formData.ExtPhoneNo,
			ext2: formData.opExtPhoneNo,
			name: formData.title,
			icon_src: formData.icon_src,
			icon_url: formData.icon_url,
			noted: formData.noted,
			phone1: formData.primaryPhoneNo,
			phone2: formData.optionalPhoneNo,
			details: formData.content,
			work_time: formData.workingHour,
			cover_img: formData.cover_img
		};
		this.pageContent.department = this.pageContent.department.map(department => {
			if (department.id === this.cardId) {
				return updatedDepartment;
			}
			return department;
		});

		if (!this.cardId) {
			this.pageContent.department.push({
				...updatedDepartment,
				id: (this.pageContent.department.length + 1).toString()
			});
		}

		this.departmentService.updatePageContent("SERVICE", this.pageContent).pipe(this.pickFirstOrUntil()).subscribe({
			next: (response: PageResponse) => {
				this.utilityService.showSnackBarCloseLabel("Update successful!");
				this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
				this.goBack();
			}, error: (error: any) => {
				console.error("Error updating page content:", error);
			}
		});

	}

	onFileSelected(event: any) {
		if (event.target.files && event.target.files.length > 0) {
			this.selectedFile = <File>event.target.files[0];
			const allowedFileTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
			if (this.selectedFile.size > 1000000) {
				this.avatarSizeError = true;
				return;
			}
			// Check if the selected file type is in the allowed file types.
			if (!allowedFileTypes.includes(this.selectedFile.type)) {
				this.utilityService.showSnackBarCloseLabel("Invalid file type. Only JPEG, WEBP, JPG, and PNG types are allowed.");
				this.selectedFile = undefined;
				return;
			}
			this.avatarSizeError = false;
			this.onUpload();
		} else {
			this.selectedFile = undefined;
		}
	}

	onFileDropped(event: any) {
		event.preventDefault();
		this.selectedFile = event.dataTransfer.files[0];
		this.onFileSelected({ target: { files: [this.selectedFile] } });
	}

	onDragOver(event: any) {
		event.stopPropagation();
		event.preventDefault();
	}

	onUpload() {
		if (this.selectedFile) {
			this.uploadFile(this.selectedFile);
		} else {
			console.log("No file selected");
		}
	}

	uploadFile(file: File, id?: string): void {
		const formData = new FormData();
		formData.append("file", file);

		// Only append the ID if it's provided
		if (id) {
			formData.append("id", id);
		}

		const pageName = "SERVICE";
		this.departmentService
			.uploadIcon(pageName, file)
			.then(data => {
				if (data.status.code !== 1000) {
					this.utilityService.showSnackBarCloseLabel(data.status.description);
					this.removeFile();
				} else {
					console.log("data", data);
					const imagePath = data?.data?.url_path ?? null;
					const sourcePath = data?.data?.source_path ?? null;
					if (imagePath) {
						console.log("imagePath", imagePath);
						this.serviceForm.patchValue({ icon_src: sourcePath, icon_url: imagePath });
						this.generateImageUrl(imagePath, "icon");

						console.log("service", this.serviceForm.value);
					}
				}
			})
			.catch(error => console.error("Error uploading file:", error));
	}

	removeFile(): void {
		this.selectedFile = undefined;
		this.filePreview = null;
	}

	onContentChange(content: any) {
		this.serviceForm.patchValue({ content: content });
	}

	onRichTextChange(content: string) {
		this.richTextContent = content;
	}

	goBack(): void {
		this.Location.back();
	}

	UploadApiUrl = `cms/page/SERVICE/upload-image`;

	handleImageUploaded(event: { imagePath: string; imageId: string }): void {
		this.hasUploadError = false;
		this.serviceForm.patchValue({ cover_img: event.imagePath });
		this.cdRef.detectChanges();
	}

	handleUploadError() {
		this.hasUploadError = true;
	}
}
