/* eslint-disable prettier/prettier */
import { Subscription } from "rxjs";

import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CmsHttpService } from "@shared/services/local-services/http/cms-http.service";

import { FileItem, HowToUseContent, HowToUseItem, PageResponse } from "../../core/models/pages";
import { FormatdateService } from "../../core/services/formatdate.service";
import { GlobalsService } from "../../core/services/globals.service";
import { PopupNormalDiglogComponent } from "../../core/shared/popup-normal-diglog/popup-normal-diglog.component";
import { BaseComponent } from "@shared/components/base/base.component";

interface FormUploadItem {
	file: File;
	progress: number;
	path_file?: string;
	title: string;
	subscription?: Subscription;
}

interface FormUploads {
	uploadingItems: FormUploadItem[];
	completedItems: FormUploadItem[];
}

interface HowToForm extends FormGroup {
	uploads?: FormUploads;
}

@Component({
	selector: "app-how-to-use",
	templateUrl: "./how-to-use.component.html",
	styleUrls: ["./how-to-use.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class HowToUseComponent extends BaseComponent implements OnInit {
	howtoForms: HowToForm[] = [];
	isLoading: boolean = false;
	lastUpdatedDate: string = "";
	filename: string = "";
	fileurl: string = "";
	completeditems: any[] = [];
	uploadError: boolean = false;
	errorMassge: string;
	nonPdfError: string;
  hasFileSizeError: boolean = false;
  errorIndex: number = -1;

	constructor(
		private formBuilder: FormBuilder,
		private cmsService: CmsHttpService,
		private cdr: ChangeDetectorRef,
		private dialog: MatDialog,
		private fmd: FormatdateService,
		private globalSVC: GlobalsService,
		private utilityService: UtilityService
	) {
    super()
  }

	ngOnInit(): void {
		this.getPageContent("HOW_TO_USE");
		this.howtoForms.forEach((form, formIndex) => {
			form.get("title")?.valueChanges.pipe(this.pickUntil()).subscribe(value => {
				console.log(`Title for form at index ${formIndex}: ${value}`);
			});
		});
	}

	getPageContent(pageName: string): void {
		this.cmsService.getPageContent(pageName).pipe(this.pickFirstOrUntil()).subscribe({
			next:(response: PageResponse) => {
				const content = response.data.content;
				if (this.isHowToUseContent(content)) {
					content.file.forEach((item: HowToUseItem) => {
						const form = this.createHowToForm(item);
						// Patch value for title
						form.patchValue({ title: item.title });
						// Patch values for files
						const filesArray = form.get("files") as FormArray;
						if (item.file.length > 0) {
							item.file.forEach(fileItem => {
								const fileForm = this.formBuilder.group({
									title: fileItem.title,
									path_file: fileItem.path_file
								});
								filesArray.push(fileForm);
							});
							this.completeditems.push(item.file);
						}

						this.howtoForms.push(form);
					});
				} else {
					console.error("Invalid content type");
				}
				this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
			},
			error:(error: any) => {
				console.error("Error fetching HowToUseItems:", error);
			}
  });
	}

	isHowToUseContent(content: any): content is HowToUseContent {
		return "file" in content;
	}

	createHowToForm(item?: HowToUseItem): HowToForm {
		let form = this.formBuilder.group({
			title: [item ? item.title : "", Validators.required],
			files: this.formBuilder.array([])
		}) as HowToForm;

		form.uploads = {
			uploadingItems: [],
			completedItems: []
		};

		return form;
	}

	createFileForm(): FormGroup {
		return this.formBuilder.group({
			title: ["", Validators.required],
			path_file: ""
		});
	}

	addHowToForm() {
		const form = this.createHowToForm();
		this.howtoForms.push(form);
	}

	removeHowToForm(index: number) {
		if (index !== 0) {
			const dialogRef = this.dialog.open(PopupNormalDiglogComponent, { panelClass: "popup-dialog" });
			dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
				if (result) {
					this.howtoForms.splice(index, 1);
					this.saveAll();
				}
			});
		}
	}

	removeFile(parentIndex: number, file: any): void {
		const dialogRef = this.dialog.open(PopupNormalDiglogComponent, { panelClass: "popup-dialog" });
		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
			if (result) {
				const files = this.completeditems[parentIndex];
				const index = files.indexOf(file);
				if (index !== -1) {
					files.splice(index, 1);
					this.completeditems[parentIndex] = [...files];
				}

				const filesFormArray = this.howtoForms[parentIndex].get("files") as FormArray;
				const formFileIndex = filesFormArray.value.findIndex(
					(fileForm: FileItem) => fileForm.path_file === file.path_file
				);
				if (formFileIndex !== -1) {
					filesFormArray.removeAt(formFileIndex);
				}
				this.cdr.detectChanges();
				this.saveAll();
			}
		});
	}

	clickToUpload(fileInput: any) {
		fileInput.click();
	}

	handleFileInput(event: Event, formIndex: number) {
		const target = event.target as HTMLInputElement;
		const files = target?.files;
		if (files) {
			this.processFiles(files, formIndex);
		}
	}

	handleFileDrop(event: DragEvent, formIndex: number) {
		this.preventDefault(event);
		if (event.dataTransfer) {
			this.processFiles(event.dataTransfer.files, formIndex);
		}
	}

	preventDefault(event: Event) {
		event.preventDefault();
		event.stopPropagation();
	}

	processFiles(files: FileList, formIndex: number) {
		for (let i = 0; i < files.length; i++) {
			let file = files.item(i);
			if (file) {
        if(file.size > 5000000){
          this.hasFileSizeError = true;
          this.errorIndex = formIndex;
          return;
        }
				if (file.type === "application/pdf") {
          this.hasFileSizeError = false;
          this.errorIndex = -1;
					this.uploadFileToServer(file, formIndex);
				} else {
					this.nonPdfError = "Please select only PDF files to upload.";
					console.log(this.nonPdfError);
				}
			}
		}
	}

	uploadFileToServer(file: File, formIndex: number) {
		this.howtoForms[formIndex] = this.howtoForms[formIndex] || this.createHowToForm();

		const uploadItem: FormUploadItem = { file: file, progress: 0, title: "", path_file: "" };
		this.howtoForms[formIndex].uploads?.uploadingItems.push(uploadItem);

		const formData = new FormData();
		formData.append("file", file);
		const progressInterval = setInterval(() => {
			if (uploadItem.progress < 90) {
				uploadItem.progress += 1;
			} else {
				clearInterval(progressInterval);
			}
		}, 1000);
		const pageName = "HOW_TO_USE";

		this.cmsService.uploadFile(pageName, file).then(
			responseBody => {
				clearInterval(progressInterval);
				uploadItem.progress = 100;
				// Handle the successful upload response
				console.log(responseBody);
				if (responseBody.status.code === 1000) {
					uploadItem.path_file = responseBody.data.url_path;
					uploadItem.title = file.name;
					const completedItem: FormUploadItem = {
						file: file,
						progress: 100,
						path_file: responseBody.data.url_path,
						title: file.name
					};

					if (!this.completeditems[formIndex]) {
						this.completeditems[formIndex] = [];
					}
					this.howtoForms[formIndex].uploads?.completedItems.push(completedItem);
					this.completeditems[formIndex].push(completedItem);
					this.howtoForms[formIndex].uploads!.uploadingItems = this.howtoForms[
						formIndex
					].uploads!.uploadingItems.filter(item => item !== uploadItem);
				} else {
					this.uploadError = true;
					this.errorMassge = responseBody.status.description;
					console.error("File upload failed:", responseBody.status.description);
				}
			},
			error => {
				clearInterval(progressInterval);
				console.error(error);
			}
		);
	}

	cancelUpload(formIndex: number, uploadIndex: number) {
		const form = this.howtoForms[formIndex];
		const uploadItem = form.uploads?.uploadingItems[uploadIndex];
		if (uploadItem && uploadItem.subscription) {
			uploadItem.subscription.unsubscribe();
		}
		form.uploads?.uploadingItems.splice(uploadIndex, 1);
	}

	saveAll() {
		this.isLoading = true;
		const files: any[] = [];
		this.howtoForms.forEach((form, formIndex) => {
			if (form.valid) {
				const formValue = form.value;
				const title = formValue.title;
				const fileItems: any[] = [];

				// Collect completedItems
				form.uploads?.completedItems.forEach(uploadItem => {
					const fileItem = {
						title: uploadItem.title,
						path_file: uploadItem.path_file
					};
					fileItems.push(fileItem);
				});

				// Collect uploadingItems
				form.uploads?.uploadingItems.forEach(uploadItem => {
					const fileItem = {
						title: uploadItem.title,
						path_file: uploadItem.path_file
					};
					fileItems.push(fileItem);
				});

				const existingFiles = formValue.files || []; // Get existing files from the form value
				const fileItem = {
					title: title,
					file: [...existingFiles, ...fileItems] // Merge existing files with newly uploaded items
				};
				files.push(fileItem);
			} else {
				console.warn("One or more forms are invalid.");
			}
		});

		// Create the howToUseContentData object.
		const howToUseContentData: HowToUseContent = {
			title: "How TO USE",
			file: files
		};

		console.log("howToUseContentData", howToUseContentData);

		// Call the service method to save the data
		this.cmsService.updatePageContent("HOW_TO_USE", howToUseContentData).pipe(this.pickFirstOrUntil()).subscribe((response: PageResponse) => {
			if (response.status.code === 1000) {
				this.utilityService.showSnackBarCloseLabel("Update successful!");
				// console.log("Update successful!", response.data);
				this.lastUpdatedDate = this.fmd.formatDateString(response.data.updated_at);
			} else {
				// this.swaltoastService.showToast('error', response.status.description);
				this.utilityService.showSnackBarCloseLabel(response.status.description);
				console.log("Error saving data:", response.status.code);
			}
		});

		this.isLoading = false;
	}
}
