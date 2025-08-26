import { finalize, forkJoin } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { ImageViewerComponent } from "@shared/components/wrapper/image-viewer/image-viewer.component";
import { DIALOG_WIDTH, DIALOG_WIDTH_LG, MODAL_WIDTH_SM } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { formatLocalDateTime } from "@shared/functions/date.functions";
import { createImageSrc } from "@shared/functions/utility.functions";
import {
	BucketForm,
	ExaminationNoteForm,
	PhysicalExaminationFormModel,
	SystematicReviewFormModel
} from "@shared/models/forms/examination-note.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import {
	ExaminationNoteViewModel,
	PhysicalExaminationViewModel,
	SystematicReviewViewModel
} from "@shared/models/view/examination-note.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { DrawOnCanvasComponent } from "@ui/draw-on-canvas/draw-on-canvas.component";
import { IAttachmentV2 } from "@shared/models/interfaces/http/IAttachmentV2";
import { APP_SETTINGS } from "@shared/constants/app-settings";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { getLocalStorageItem } from "@shared/functions";
import { STORAGE_KEY_JWT_TOKEN } from "@shared/constants/storage-keys";

@Component({
	selector: "app-examination-review-tabs",
	templateUrl: "./examination-review-tabs.component.html",
	styleUrls: ["./examination-review-tabs.component.scss"]
})
export class ExaminationReviewTabsComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("tab1Label") tab1Label: TemplateRef<any>;
	@ViewChild("tab1Content") tab1Content: TemplateRef<any>;
	@ViewChild("tab2Label") tab2Label: TemplateRef<any>;
	@ViewChild("tab2Content") tab2Content: TemplateRef<any>;
	@ViewChild("tab3Label") tab3Label: TemplateRef<any>;
	@ViewChild("tab3Content") tab3Content: TemplateRef<any>;

	@Input() examinationNoteForm: FormGroup<ExaminationNoteForm>;
	@Input() examinationNoteDetail: ExaminationNoteViewModel;

	public shortcutEnum = ShortcutEnum;
	public loggedUserID: string;

	public tabs: ITab[] = [];
	public selectedTabIndex = 0;

	public systematicReviewOptions: Array<AutoCompleteOption<any>>;
	public imageTemplateOptions: Array<AutoCompleteOption<any>>;
	public systematicReviewValueData: IRadio[] = [];
	public abnormalEnum = "Abnormal";
	public abnormalDataID: number;

	public uploadedFile: any = null;
	public isImageFileExists = false;
	public uploadImageEnum = UploadImageEnum;
	public uploadedImageDetails: Array<{
		fileName: string;
		id: number;
		updatedBy: string;
		updatedAt: string;
		imageSource: string;
		type: "upload" | "template";
		isLoading: boolean;
	}> = [] as any;
	public isViewOnly = false;

	constructor(
		private authenticationService: AuthenticationService,
		public fb: FormBuilder,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private _matDialog: MatDialog,
		private activatedRoute: ActivatedRoute,
		private opdRequestStateService: OPDRequestStateService,
		private _cdr: ChangeDetectorRef,
		private http: BaseGatewayHttpService
	) {
		super();
	}

	ngOnInit(): void {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.isBillPaid) this.isViewOnly = true;
		});
		this.getEnumData();

		this.authenticationService.currentUser$.subscribe(res => {
			this.loggedUserID = res.idUlid;
		});
	}

	ngAfterViewInit(): void {
		this.tabs.push(
			{
				labelTemplate: this.tab1Label,
				contentTemplate: this.tab1Content
			},
			{
				labelTemplate: this.tab2Label,
				contentTemplate: this.tab2Content
			},
			{
				labelTemplate: this.tab3Label,
				contentTemplate: this.tab3Content
			}
		);

		if (this.examinationNoteDetail.files?.length > 0) {
			this.isImageFileExists = true;
			this.examinationNoteDetail.files.forEach((element: any) => {
				this.uploadedImageDetails.push({
					id: element.file_id,
					fileName: element.original_file_name,
					type: "upload",
					updatedBy: element.updated_by_name,
					updatedAt: element.updated_at ? formatLocalDateTime(element.updated_at, "DD-MM-YYYY, hh:mm a") : "",
					isLoading: false
				} as any);
			});
			this.setUploadedImageSrc();
			this.setInitialFormValues();
		} else {
			this.addImageRow("upload");
		}

		if (this.isLoggedUserHaveNotes || !this.physicalExaminationArrayValues.length) {
			this.addNoteFormControl(this.loggedUserNotes);
		}
	}

	private getEnumData() {
		const systematicReview: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.SYSTEMATIC_REVIEW };
		const systematicReviewValues: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.SYSTEMATIC_REVIEW_VALUES };
		const imageTemplates: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.IMAGE_TEMPLATES };

		forkJoin([
			this.sharedWrapperService.getEnumType(systematicReview),
			this.sharedWrapperService.getEnumType(systematicReviewValues),
			this.sharedWrapperService.getEnumType(imageTemplates)
		])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([resp1, resp2, resp3]) => {
					this.systematicReviewOptions = resp1 ?? [];
					this.imageTemplateOptions = resp3 ?? [];
					resp2.forEach(_x => {
						this.systematicReviewValueData.push({
							value: _x.id,
							label: _x.value.toString()
						});
						if (_x.value == this.abnormalEnum) {
							this.abnormalDataID = _x.id;
						}
					});
					this.addSystematicFormInitialValues();
				}
			});
	}

	public tabChanged(event: number | string) {
		this.selectedTabIndex = +event;
	}

	public get physicalExaminationArrayValues() {
		return this.examinationNoteDetail?.physical_examination ?? [];
	}

	public get uploadedDataFormArray(): FormArray {
		return this.examinationNoteForm.get("files") as FormArray;
	}

	public get filteredPhysiscalExaminationNotes() {
		return this.physicalExaminationArrayValues.filter(_row => _row.created_by !== this.loggedUserID);
	}

	public getFormControl(index: number, controlName: string): FormControl {
		return this.uploadedDataFormArray.at(index).get(controlName) as FormControl;
	}

	public addNoteFormControl(value: PhysicalExaminationViewModel = {} as any) {
		const mappedData = PhysicalExaminationFormModel.mapFromViewModel({
			physical_exam_id: value.physical_exam_id ?? null,
			physical_exam: value.physical_exam ?? null
		} as any);
		this.physiscalExaminationFormArray.push(this.fb.group(mappedData));
	}

	public getFormGroupByIndex(index: number): FormGroup {
		return this.physiscalExaminationFormArray?.at(index) as FormGroup;
	}

	public getFormControlByIndex(index: number, controlName: string): FormControl {
		return this.physiscalExaminationFormArray?.at(index).get?.(controlName) as FormControl;
	}

	public get physiscalExaminationFormArray(): FormArray {
		return this.examinationNoteForm.get("physical_examination") as FormArray;
	}

	public get isLoggedUserHaveNotes() {
		return this.physicalExaminationArrayValues.findIndex(_row => _row.created_by === this.loggedUserID) >= 0;
	}

	public get loggedUserNotes() {
		return this.physicalExaminationArrayValues.find(_row => _row.created_by === this.loggedUserID);
	}

	public onPhysiscalExaminationClick(note: string) {
		this.getFormControlByIndex(0, "physical_exam").setValue(note);
		this.examinationNoteForm.updateValueAndValidity();
	}

	public addSystematicFormInitialValues() {
		const systematicReviewDetails = this.examinationNoteDetail?.systematic_review ?? [];
		this.systematicReviewOptions.map(res => {
			const patchData = systematicReviewDetails.find(_x => _x.label_id === res.id);
			const mappedData = SystematicReviewFormModel.mapFromViewModel({
				systematic_review_id: patchData?.systematic_review_id ?? null,
				label_id: res.id,
				value_id: patchData?.value_id ?? null,
				abnormal_note: patchData?.abnormal_note ?? ""
			} as any);
			this.examinationNoteForm.controls.systematic_review.push(this.fb.group(mappedData));
		});
	}

	public getSystematicReviewFormGroupByIndex(index: number): FormGroup {
		return this.getSystematicReviewFormArray?.at(index) as FormGroup;
	}

	public getSystematicReviewFormControlByIndex(index: number, controlName: string): FormControl {
		return this.getSystematicReviewFormArray?.at(index)?.get?.(controlName) as FormControl;
	}

	public get getSystematicReviewFormArray(): FormArray {
		return this.examinationNoteForm.get("systematic_review") as FormArray;
	}

	public isAbnormalValueSelected(index: number): boolean {
		return this.getSystematicReviewFormControlByIndex(index, "value_id")?.value != this.abnormalDataID;
	}

	public get systematicReviewUpdatedData(): SystematicReviewViewModel {
		return this.examinationNoteDetail?.systematic_review?.length
			? this.examinationNoteDetail.systematic_review[0]
			: ({} as SystematicReviewViewModel);
	}

	private setUploadedImageSrc() {
		this.uploadedImageDetails.forEach(each => {
			each.isLoading = true;
			this.opdWrapperService
				.getExaminationImage("application/image", `patient_order/patient_bucket/${each.id}/download`)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => each.isLoading = false)
				)
				.subscribe({
					next: res => {
						createImageSrc(res).then(src => {
							each.imageSource = src;
						});
					}
				});
		});
	}

	public setInitialFormValues() {
		this.uploadedImageDetails.forEach(each => {
			const newFg = this.fb.group(new BucketForm());

			newFg.patchValue({ upload_type: "upload", is_image_loaded: true });

			this.examinationNoteForm.controls.files.push(newFg);
		});
	}

	public fileRemoved(imageId: string) {
		if (!imageId) return;
		this.opdWrapperService
			.deleteExaminationImage(parseInt(imageId))
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public deleteImageFile(imageId: number, itemIndex: number) {
		this.opdWrapperService
			.deleteExaminationImage(imageId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					itemIndex > -1 ? this.uploadedImageDetails.splice(itemIndex, 1) : "";
					this.examinationNoteForm.controls.files.removeAt(itemIndex);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public openDeleteModal(imageId: number, itemIndex: number) {
		if(!imageId) {
			this.examinationNoteForm.controls.files.removeAt(itemIndex);
			this.uploadedImageDetails.splice(itemIndex, 1);
		} else {
			this._matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: DIALOG_WIDTH,
					data: {
						description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
						title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
						deleteActionCallback: () => this.deleteExaminationImage(imageId),
						successMsg: this.translocoService.translate("deleted_entry_success_msg", {}, "shared")
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: (response: boolean) => {
						if (response) {
							this.examinationNoteForm.controls.files.removeAt(itemIndex);
							this.uploadedImageDetails.splice(itemIndex, 1);

							if(this.uploadedDataFormArray.length === 0) {
								this.addImageRow("upload");
							}
						}
					}
				});
		}
	}

	public openPreviewImage(imageSrc: any) {
		const dialogRef = this._matDialog.open(ImageViewerComponent, {
			width: MODAL_WIDTH_SM,
			hasBackdrop: true,
			data: {
				imageSource: imageSrc
			}
		});

		dialogRef.afterClosed().subscribe(result => {});
	}

	private deleteExaminationImage = (imageId: number) => {
		return this.opdWrapperService.deleteExaminationImage(imageId);
	};

	public addImageRow(type: "upload" | "template") {
		const newFg = this.fb.group(new BucketForm());

		newFg.patchValue({ upload_type: type });

		this.examinationNoteForm.controls.files.push(newFg);
	}

	fileUploaded(file: IAttachmentV2[], index: number) {
		this.uploadedDataFormArray.controls.at(index)?.patchValue(file[0]);
		if(this.uploadedImageDetails[index]) this.uploadedImageDetails[index].isLoading = true;
		this.opdWrapperService
			.getExaminationImage("application/image", `patient_order/patient_bucket/${file[0].id}/download`)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.uploadedImageDetails[index].isLoading = false)
			)
			.subscribe({
				next: res => {
					createImageSrc(res).then(src => {
            const obj = {
							id: file[0].id,
							fileName: file[0].original_file_name,
							updatedBy: file[0].updated_by_name ?? "",
							imageSource: src,
							updatedAt: file[0].updated_at ? formatLocalDateTime(file[0].updated_at, "DD-MM-YYYY, hh:mm a") : "",
							type: this.uploadedDataFormArray.controls.at(index)?.get("upload_type")?.value ?? "upload",
							isLoading: false
						};
            this.uploadedImageDetails[index] = obj;

						this.uploadedDataFormArray.controls.at(index)?.patchValue({ is_image_loaded: true });

						this._cdr.detectChanges();
					});
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public selectTemplate(data: AutoCompleteOption<any>, index: number) {
		if (!data?.id) {
			return;
		}
		this.uploadedDataFormArray.controls.at(index)?.patchValue({
			template_id: data?.id,
			isLoading: true
		});
		this.opdWrapperService
			.getExaminationImage("application/image", `bucket/template-image/${data?.id}`)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.uploadedDataFormArray.controls.at(index)?.patchValue({isLoading: false}))
			)
			.subscribe({
				next: res => {
					createImageSrc(res).then(src => {
						this.openCanvasEditor(src, index, `${data.value}.png`);
					});
				},
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)

			});
	}

	public openCanvasEditor(imageSrc: string, index: number, filename: string) {
		this._matDialog
			.open(DrawOnCanvasComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_LG,
				data: { imageSrc }
			})
			.afterClosed()
			.subscribe({
				next: (response: string) => {
					if (response) {
						this.deleteOldImage(index, response, filename);
					}
				}
			});
	}

	uploadNewFile(index: number, response: string, filename: string) {
		const blob = this.dataURLToBlob(response);
		const formData = new FormData();
		const token = getLocalStorageItem(STORAGE_KEY_JWT_TOKEN);
		formData.append("file", blob, filename);
		formData.append("file", '{"color":null}');
		// TO DO- refactor fetch(promise) to observable.
		if(this.uploadedImageDetails[index]) this.uploadedImageDetails[index].isLoading = true;
		if(this.uploadedDataFormArray.controls.at(index)?.value) this.uploadedDataFormArray.controls.at(index)?.patchValue({isLoading: true});
		fetch(
			`${APP_SETTINGS.gateway_api_url}${APP_SETTINGS.gateway_api_v1}patient_order/patient_bucket?module=patient_data&type=examination_note`,
			{
				method: "POST",
				headers: {
					authorization: `Bearer ${token}`,
					"x-api-key": `${APP_SETTINGS.gateway_api_key}`
				},
				body: formData
			}
		)
			.then(response => {
				return response.json();
			})
			.then(result => {
				const data = result.data[0];
				console.log(index);
				this.uploadedDataFormArray.controls.at(index)?.patchValue(data);
				this.opdWrapperService
					.getExaminationImage("application/image", `patient_order/patient_bucket/${data.id}/download`)
					.pipe(
						this.pickFirstOrUntil(),
						finalize(() => this.uploadedImageDetails[index].isLoading = false)
					)
					.subscribe({
						next: res => {
							createImageSrc(res).then(src => {
								const obj = {
									id: data.id,
									fileName: data.original_file_name,
									updatedBy: data.updated_by_name ?? "",
									imageSource: src,
									updatedAt: data.updated_at ? formatLocalDateTime(data.updated_at, "DD-MM-YYYY, hh:mm a") : "",
									type: this.uploadedDataFormArray.controls.at(index)?.get("upload_type")?.value ?? "upload",
									isLoading: false
								};

								this.uploadedImageDetails[index] = obj;

								this.uploadedDataFormArray.controls.at(index)?.patchValue({ is_image_loaded: true, isLoading: false });

								this._cdr.detectChanges();
							});
						},
				    error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)

					});
			})
			.catch(error => {
				console.error("Error:", error);
			});
	}

	deleteOldImage(index: number, response: string, filename: string) {
		if (this.uploadedImageDetails[index]?.id) {
			this.uploadedDataFormArray.controls.at(index)?.patchValue({isLoading: true});
			this.opdWrapperService
				.deleteExaminationImage(this.uploadedImageDetails[index].id!)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => this.uploadedDataFormArray.controls.at(index)?.patchValue({isLoading: false}))
				)
				.subscribe({
					next: res => {
						this.uploadNewFile(index, response, filename);
					},
				  error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
		} else {
			this.uploadNewFile(index, response, filename);
		}
	}

	dataURLToBlob(dataURL: string) {
		const byteString = atob(dataURL.split(",")[1]);
		const mimeString = dataURL.split(",")[0].split(":")[1].split(";")[0];

		const ab = new ArrayBuffer(byteString.length);
		const ia = new Uint8Array(ab);

		for (let i = 0; i < byteString.length; i++) {
			ia[i] = byteString.charCodeAt(i);
		}

		return new Blob([ab], { type: mimeString });
	}
}
