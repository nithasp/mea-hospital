/* eslint-disable @angular-eslint/no-empty-lifecycle-method */
/* eslint-disable prettier/prettier */
import { finalize, Subject, takeUntil } from "rxjs";

import { DatePipe, Location } from "@angular/common";
import { Component, OnDestroy, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { MatSnackBar } from "@angular/material/snack-bar";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { base64ToUrl } from "@shared/functions";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CmsHttpService } from "@shared/services/local-services/http/cms-http.service";

import { CategoryResponse, ContentItem } from "../../core/models/content";
import { ContentsService } from "../../core/services/content.service";

export interface IContentItemForm {
	id: string | FormControl<string | null> | null;
	title: string | FormControl<string | null> | null;
	content: string | FormControl<string | null> | null;
	status: string | FormControl<string | null> | null;
	start_publish_date: string | FormControl<string | null> | null;
	end_publish_date: string | FormControl<string | null> | null;
	category_id: string | FormControl<string>;
	image_id: string | FormControl<string | null> | null;
}

interface ICategory {
	title: string;
	value: string;
}

@Component({
	selector: "app-view-content",
	templateUrl: "./view-content.component.html",
	styleUrls: ["./view-content.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class ViewContentComponent implements OnInit, OnDestroy {
	isLoading = false;
	isEditMode: boolean = false;

	contentForm: FormGroup;
	categoryOptions: { label: string; value: string; data: string }[] = [];

	contentItem: any;
	richTextContent: string;
	statusOptions = [
		{ label: "Draft", value: "DRAFT" },
		{ label: "Scheduled", value: "SCHEDULED" },
		{
			label: "Published",
			value: "PUBLISHED"
		}
	];

	categoryControl = new FormControl<ICategory | null>(null, Validators.required);
	categories: ICategory[] = [];

	contentID: string | null;
	image_source?: string;
	required: boolean;
	isSubmitting: boolean;
	hasUploadError: boolean = false;

	constructor(
		private formBuilder: FormBuilder,
		private contentSVC: ContentsService,
		private cmsHttpService: CmsHttpService,
		private datePipe: DatePipe,
		private route: ActivatedRoute,
		private location: Location,
		private snackBar: MatSnackBar,
		public sharedWrapperService: SharedWrapperService
	) {
	}

	private destroy$ = new Subject<void>();

	ngOnInit() {
		this.initializeForm();
		this.getCategories();

		this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
			const id = params.get("id");
			this.contentID = id;
			if (id) {
				// Edit mode
				this.isEditMode = true;
				this.isLoading = true;
				this.contentSVC
					.getContentItem(id)
					.pipe(finalize(() => (this.isLoading = false)))
					.subscribe(
						contentItem => {
							if (contentItem) {
								this.contentItem = contentItem;
								this.populateFormWithContentItem();
								this.generateImageUrl(this.contentItem.data.image_url);
							} else {
								this.snackBar.open("Content item is null", "Close", { duration: 3000 });
							}
						},
						error => {
							this.snackBar.open("An error occurred: " + error.message, "Close", { duration: 3000 });
						}
					);
			} else {
				this.isEditMode = false;
			}
			this.isLoading = false;
		});

		this.categoryControl.valueChanges.subscribe(data => {
			this.contentForm.controls["category_id"].setValue(data?.value, { emitEvent: false });
		});
	}

	generateImageUrl(image_url: string) {
		this.sharedWrapperService.getCmsFile(image_url).pipe().subscribe({
			next: res => {
				this.image_source = base64ToUrl(res as string);
			},
			error: err => {
				console.log("error is", err);
			}
		});
	}

	ngOnDestroy() {
		this.destroy$.next();
		this.destroy$.complete();
	}

	initializeForm() {
		this.contentForm = this.formBuilder.group({
			id: new FormControl(""),
			title: new FormControl("", [Validators.required, Validators.maxLength(50)]),
			content: new FormControl("", [Validators.required, Validators.maxLength(5000)]),
			status: new FormControl("DRAFT", Validators.required),
			start_publish_date: new FormControl(""),
			end_publish_date: new FormControl(""),
			category_id: new FormControl("", [Validators.required]),
			image_id: new FormControl("")
		});
	}

	populateFormWithContentItem() {
		this.contentForm.patchValue({
			id: this.contentItem?.id,
			title: this.contentItem.data.title,
			content: this.contentItem.data.content,
			status: this.contentItem.data.status,
			start_publish_date: this.contentItem.data.start_publish_date,
			end_publish_date: this.contentItem.data.end_publish_date,
			category_id: this.contentItem.data.category.id,
			image_id: this.contentItem.data.image?.id
		});

		const selectedCategory = this.categories.find(category => category.value === this.contentItem.data.category.id);
		if (selectedCategory) {
			// console.log('selectedCategory', selectedCategory)
			this.categoryControl.setValue(selectedCategory);
		}

		// console.log("pop", this.contentForm.value)
	}

	getErrorMessage(controlName: string): string {
		const control = this.contentForm.get(controlName);
		if (control && control.touched && control.invalid) {
			if (control.hasError("required")) {
				return `The ${controlName} field is required.`;
			}
			if (control.hasError("maxLength")) {
				const maxLengthError = control.getError("maxLength");
				return `The ${controlName} field should not exceed ${maxLengthError.requiredLength} characters.`;
			}
		}
		return "";
	}

	getCategories() {
		this.contentSVC.getCategories().subscribe(
			(response: CategoryResponse) => {
				if (response.status.code === 1000) {
					this.categoryOptions = response.data.map(category => ({
						label: category.title,
						value: category.id,
						data: category.title
					}));

					this.categories = response.data.map(category => ({
						title: category.title,
						value: category.id
					}));
				} else {
					console.error("Failed to fetch categories:", response.status.description);
				}
			},
			error => {
				console.error("Failed to fetch categories:", error);
			}
		);
	}

	onCategoryChange(category: ICategory) {
		// console.log(category);
		this.contentForm.patchValue({ category_id: category.value });
	}

	get UploadApiUrl() {
		return this.cmsHttpService.getUploadApiUrl();
	}

	handleImageUploaded(event: { imagePath: string; imageId: string }): void {
		this.hasUploadError = false;
		this.contentForm.patchValue({ image_id: event.imageId });
		// console.log('imagePath', event.imagePath, 'imageId', event.imageId);
	}

	onContentChange(content: string) {
		this.richTextContent = content;
	}

	onRichTextChange(content: string) {
		this.richTextContent = content;
	}

	onStatusChange(event: any) {
		console.log(event);
	}

	onSubmit() {
		if (this.contentForm.valid && this.categoryControl.valid) {
			const formattedStartDate = this.datePipe.transform(
				this.contentForm.get("start_publish_date")?.value,
				"yyyy-MM-dd"
			);
			const formattedEndDate = this.datePipe.transform(this.contentForm.get("end_publish_date")?.value, "yyyy-MM-dd");

			const formData = this.contentForm.value;

			// Prepare start_publish_date
			if (formData.status === "PUBLISHED") {
				const currentDate = new Date();
				formData.start_publish_date = this.datePipe.transform(currentDate, "yyyy-MM-dd HH:mm:ss");
			} else {
				formData.start_publish_date = formattedStartDate;
			}

			// Prepare common data for ContentItem
			const commonContentItemData: Partial<ContentItem> = {
				title: formData.title,
				content: formData.content,
				status: formData.status,
				start_publish_date: formData.start_publish_date,
				end_publish_date: formattedEndDate,
				category_id: formData.category_id.toString(),
				image_id: formData.image_id
			};

			if (this.isEditMode && this.contentID) {
				const editContentItem: ContentItem = {
					id: this.contentID,
					...commonContentItemData
				};
				// console.log('editContentItem', editContentItem)
				this.contentSVC.updateContentItem(this.contentID, editContentItem).subscribe(
					(response: ContentItem) => this.handleSuccessfulResponse(response),
					(error: any) => this.handleErrorResponse(error)
				);
			} else {
				const newContentItem: ContentItem = {
					...commonContentItemData
				};
				this.contentSVC.addContentItem(newContentItem).subscribe(
					response => this.handleSuccessfulResponse(response),
					(error: any) => this.handleErrorResponse(error)
				);
			}
		} else {
			this.handleFormValidationErrors();
		}
	}

	handleFormValidationErrors() {
		Object.keys(this.contentForm.controls).forEach(key => {
			const control = this.contentForm.get(key);
			if (control?.errors != null) {
				Object.keys(control.errors).forEach(keyError => {
					this.markFormGroupAsTouched(this.contentForm);
					console.log("Key: " + key + ", Error: " + keyError + ",  value: ");
				});
			}
		});

		if (!this.categoryControl.valid) {
			this.categoryControl.markAsTouched();
		}
	}

	handleSuccessfulResponse(response: any) {
		if (response.status && response.status.code === 1000) {

			this.isLoading = false;
			this.snackBar.open("Operation successful!", "Close", {
				duration: 3000,
				verticalPosition: "top",
				horizontalPosition: "end"
			});
			this.location.back();
		} else {
			this.snackBar.open(response.status.description, "Close", {
				duration: 3000,
				verticalPosition: "top",
				horizontalPosition: "end"
			});
		}
	}

	handleErrorResponse(error: any) {
		this.snackBar.open(error.status.description, "Close", {
			duration: 3000,
			verticalPosition: "top",
			horizontalPosition: "end"
		});
		this.isLoading = false;
		// TODO:: Handle the error
	}

	markFormGroupAsTouched(formGroup: FormGroup) {
		Object.values(formGroup.controls).forEach(control => {
			control.markAsTouched();
			if (control instanceof FormGroup) {
				this.markFormGroupAsTouched(control);
			}
		});
	}

	getValidationMessage(controlName: string): string {
		const control = this.contentForm.get(controlName);
		if (control && control.touched && control.invalid) {
			if (control.hasError("required")) {
				return `The ${controlName} field is required.`;
			}
			if (control.hasError("maxLength")) {
				const maxLengthError = control.getError("maxLength");
				return `The ${controlName} field should not exceed ${maxLengthError.requiredLength} characters.`;
			}
		}
		return "";
	}

	back() {
		this.location.back();
	}

	handleUploadError() {
		this.hasUploadError = true;
	}
}
