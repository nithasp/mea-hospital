/* eslint-disable prettier/prettier */
import { Subscription } from "rxjs";

import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { HttpClient } from "@angular/common/http";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MatDialog, MatDialogRef } from "@angular/material/dialog";
import { MatSnackBar } from "@angular/material/snack-bar";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

import { Category } from "../../core/models/content";
import { ContentsService } from "../../core/services/content.service";
import { PopupNormalDiglogComponent } from "../../core/shared/popup-normal-diglog/popup-normal-diglog.component";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-manage-category",
	templateUrl: "./manage-category.component.html",
	styleUrls: ["./manage-category.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class ManageCategoryComponent  extends BaseComponent implements OnInit {
	categoryForm!: FormGroup;
	categoryOptions: Category[] = [];
	valueChangeSubscription?: Subscription;
	showPopup: boolean = false;
	showForm: boolean = false;
	isEditing: any;
	displayTitle?: string;
	currentEditingId!: string;
	loading: boolean;
	draggedCard: any;

	colorCodes = [
		"#FFB800", // Yellow/500 // rgba
		"#00A8FF", // Primary/Primary
		"#198FFF", // Blue/500
		"#13C2C2", // Cyan/500
		"#722ED1", // purple/500
		"#EF4444", // red/500
		"#7C7C7C" // Netral
	];

	constructor(
		private router: Router,
		private http: HttpClient,
		private fb: FormBuilder,
		private contentsService: ContentsService,
		public dialogRef: MatDialogRef<ManageCategoryComponent>,
		private snackBar: MatSnackBar,
		private dialog: MatDialog
	) {
    super()
  }

	ngOnInit(): void {
		this.getCategories();
		this.categoryForm = this.fb.group({
			title: ["", Validators.required],
			description: [""],
			preview: [""]
		});
		// subscription title preview
		this.valueChangeSubscription = this.categoryForm.get("title")?.valueChanges.pipe(this.pickUntil()).subscribe(value => {
			this.displayTitle = value;
		});
	}

	getCategories() {
		this.loading = true;
		setTimeout(() => {
			this.contentsService.getCategories().pipe(this.pickFirstOrUntil()).subscribe({
				next:(response: any) => {
					const data = response.data;
					this.categoryOptions = data;
					this.loading = false;
				},
				error:error => {
					console.error("Error:", error);
				}
    });
		}, 2000);
	}

	drop(event: CdkDragDrop<string[]>) {
		moveItemInArray(this.categoryOptions, event.previousIndex, event.currentIndex);
	}

	toggleCardActiveStatus(card: any) {
		let updatedData = {
			is_active: card.is_active
		};
		this.contentsService.updateCategory(card.id, updatedData).pipe(this.pickUntil()).subscribe({
			next:() => {
				this.loading = false;
			},
			error:error => {
				console.error("Error:", error);
			}
  });
	}

	editCard(card: Category) {
		this.showForm = true;
		this.isEditing = true;
		this.currentEditingId = card.id;
		this.categoryForm.patchValue({
			title: card.title,
			description: card.description
		});
		this.displayTitle = card.title;
	}

	deleteCard(id: string) {
		const dialogRef = this.dialog.open(PopupNormalDiglogComponent, { panelClass: "popup-dialog" });
		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
			if (result) {
				// this.loading = true;
				this.contentsService.deleteCategory(id).pipe(this.pickFirstOrUntil()).subscribe({
					next:() => {
						this.loading = false;
						this.snackBar.open("Delete successful!", "Close", {
							duration: 4000,
							verticalPosition: "bottom",
							horizontalPosition: "center"
						});
						// console.log('Category deleted!');
						this.categoryOptions = this.categoryOptions.filter(category => category.id !== id);
						for (let i = 0; i < this.categoryOptions.length; i++) {
							this.categoryOptions[i].priority = i + 1;
						}
						this.contentsService.updatePriorities(this.categoryOptions).pipe(this.pickFirstOrUntil()).subscribe({
							next:() => {
								// console.log(`Updated priorities of categories`);
								this.getCategories();
							},
							error:error => console.error(`Error updating priorities of categories`, error)
          });
					},
					error:error => {
						console.error("Error:", error);
					}
      });
			}
		});
	}

	closePopup() {
		this.dialogRef.close();
		this.resetForm();
	}

	resetForm() {
		this.categoryForm.reset();
	}

	onSubmitCreateCategory() {
		this.loading = true;
		if (this.categoryForm.invalid) {
			this.loading = false;

			Object.values(this.categoryForm.controls).forEach(control => {
				control.markAsTouched();
			});
			return;
		}

		const formData = this.categoryForm.value;
		// console.log("formData", formData);
		const currentColorIndex = this.categoryOptions.length % this.colorCodes.length;
		formData.color = currentColorIndex + 1;

		if (this.isEditing) {
			const id = this.currentEditingId!;
			const updatedCategory = {
				title: formData.title,
				description: formData.description
			};

			this.contentsService.updateCategory(id, updatedCategory).pipe(this.pickFirstOrUntil()).subscribe({
				next:() => {
					this.loading = false;
					// console.log("Category updated successfully!");
					this.getCategories();
					this.resetForm();
					this.showForm = false;
				},
				error:error => console.error("Error updating category:", error)
    });
		} else {
			this.contentsService.createCategory(formData).pipe(this.pickFirstOrUntil()).subscribe({
				next:() => {
					this.loading = false;
					// console.log("Category created successfully!");
					this.getCategories();
					this.resetForm();
					this.showForm = false;
				},
				error:error => console.error("Error creating category:", error)
    });
		}
	}

	back() {
		this.showForm = false;
		this.resetForm();
	}

	// TODO

	// priority category
	onDragStart(event: DragEvent, currentIndex: number) {
		this.draggedCard = this.categoryOptions[currentIndex];
		event.dataTransfer!.setData("text", currentIndex.toString());
	}

	onDragOver(event: DragEvent) {
		event.preventDefault();
	}

	onDrop(event: DragEvent, dropIndex: number) {
		event.preventDefault();
		const currentIndex = Number(event.dataTransfer!.getData("text"));
		if (currentIndex !== dropIndex) {
			const draggedCategory = this.categoryOptions.splice(currentIndex, 1)[0];
			this.categoryOptions.splice(dropIndex, 0, draggedCategory);

			const updatedPriorities = this.categoryOptions.map((category, index) => {
				return { id: category.id, priority: index + 1 };
			});

			this.contentsService.updatePriorities(updatedPriorities).pipe(this.pickFirstOrUntil()).subscribe({
				next:response => {
					console.log(`Priorities updated!`, response), this.getCategories();
				},
				error:error => console.error(`Error updating priorities:`, error)
    });
		}
		this.draggedCard = undefined;
	}
}
