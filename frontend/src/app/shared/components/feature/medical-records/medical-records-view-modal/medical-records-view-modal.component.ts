import { finalize } from "rxjs";
import { saveAs } from "file-saver";
import moment from "moment-timezone";
import { PdfViewerComponent, PdfViewerModule } from "ng2-pdf-viewer";

import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ImagePreviewComponent } from "@shared/components/feature/image-preview/image-preview.component";
import { FileUploadV2Component } from "@shared/components/wrapper/file-upload v2/file-upload-v2.component";
import { FileUploadComponent } from "@shared/components/wrapper/file-upload/file-upload.component";
import { FileUploadGalleryComponent } from "@shared/components/wrapper/file-upload-gallery/file-upload-gallery.component";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { formatDate, getCurrentDateTime } from "@shared/functions/date.functions";
import { MedicalRecordForm, MedicalRecordFormModel } from "@shared/models/forms/medical-records.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IBucketAttachment } from "@shared/models/interfaces/http/IBucketAttachment";
import { PatientMedicalRecordPayload } from "@shared/models/payload/patient-medical-record.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { PatientMedicalRecordViewModel } from "@shared/models/view/patient-medical-record.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@Component({
	standalone: true,
	selector: "app-medical-records-view-modal",
	templateUrl: "./medical-records-view-modal.component.html",
	styleUrls: ["./medical-records-view-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }],
	imports: [
		CommonModule,
		ModalComponent,
		CardComponent,
		TranslocoModule,
		IconComponent,
		ButtonComponent,
		DialogComponent,
		MatDialogModule,
		TextInfoComponent,
		ChipStatusComponent,
		FileUploadV2Component,
		FileUploadComponent,
		InputTextComponent,
		InputRadioComponent,
		InputCheckboxComponent,
		InputDateComponent,
		InputTextareaComponent,
		SelectComponent,
		InputTimeComponent,
		ImagePreviewComponent,
		LoaderContentComponent,
		FileUploadGalleryComponent,
		PdfViewerModule
	]
})
export class MedicalRecordsViewModalComponent extends BaseComponent implements OnInit {
	@ViewChild("pdfViewerComp", { static: false }) pdfViewerComponent: PdfViewerComponent;
	public isLoading = false;
	public medicalRecordFormGroup: FormGroup<MedicalRecordForm>;
	public medicalRecord: PatientMedicalRecordViewModel;
	showDocumentMandatory: boolean = false;
	imageReset: boolean = false;
	public uploadDocumentEnum = UploadDocumentEnum;
	private matDialog: MatDialog;
	public fileExists: boolean = false;
	public isPdf: boolean = false;
	public filePath: string;
	public totalPages: number = 1;
	public currentPage: number = 1;
	public descMaxChar = TEXT_AREA_MAX_CHARS;
	public fileBlob: any;
	public statusEnum = StatusEnum;
	options: Array<AutoCompleteOption<any>> = [];
	includeItem: AutoCompleteOption<any> | null;

	constructor(
		private fb: FormBuilder,
		private opdWrapperService: OpdWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private formService: FormService,
		private staffWrapperService: StaffWrapperService,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<MedicalRecordsViewModalComponent>,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEdit: boolean;
			recordId: number;
			uploadedById: string;
			recordTypes: IRadio[];
			currentUser: AppUserViewModel;
			medicalStaffId: number;
			organizationId: string;
		},
		private utilityService: UtilityService,
		private sharedService: SharedWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.medicalRecordFormGroup = this.fb.group(new MedicalRecordForm());
		this.getMedicalRecord();

		const details = {
			idUlid: this.data.currentUser.idUlid,
			firstName: this.data.currentUser.firstName,
			firstName_th: this.data.currentUser.firstName_th,
			fullName: this.data.currentUser.firstName,
			personDetailIdUlid: this.data.currentUser.personDetailIdUlid
		};

		this.includeItem = {
			id: this.data.currentUser.idUlid,
			value: this.data.currentUser.firstName,
			thaiValue: this.data.currentUser.firstName_th,
			data: details
		};
	}

	public getMedicalRecord() {
		this.isLoading = true;

		this.opdWrapperService
			.getAllMedicalRecordById(this.data.recordId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.medicalRecord = res;

					const mappedData = MedicalRecordFormModel.mapFromViewModel(res);
					this.formService.setInitialFormValue(mappedData);
					this.medicalRecordFormGroup.patchValue(mappedData);
					let documentIds: any = [];
					if (mappedData.images && mappedData.images.length) {
						documentIds = mappedData.images.map(image => image.id);
					}
					this.medicalRecordFormGroup.controls.addedFiles.setValue(documentIds);

					console.log(mappedData, "debug Mapped data");

					if (mappedData?.images?.[0]) {
						let mimeType: string;
						switch (mappedData.images[0]?.original_file_name.split(".").at(-1)) {
							case "pdf":
								this.isPdf = true;
								mimeType = "application/pdf";
								break;

							case "png":
								mimeType = "image/png";
								break;

							case "jpeg":
								mimeType = "image/jpeg";
								break;

							case "jpg":
								mimeType = "image/jpg";
								break;

							default:
								mimeType = "application/pdf";
								break;
						}

						this.fileExists = true;
						this.getFile(mappedData.images[0].id, mimeType);
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public getImagesByType(type: string): IBucketAttachment[] {
		return this.medicalRecord.images;
	}

	getAllMedicalStaff = (pageConfig: ICommonFilters, search: string) => {
		if (!pageConfig.q.filters) {
			pageConfig.q.filters = {};
		}
		pageConfig.q.selectedIdOnTop = [this.data.uploadedById];
		pageConfig.q.filters.medicalPartyType = this.data.medicalStaffId as number;
		return this.staffWrapperService.getAllStaffAutoComplete(this.data.organizationId as string, pageConfig);
	};

	onSelectUploader(selectedValue: any) {
		this.medicalRecordFormGroup.controls.uploaded_by_name.setValue(selectedValue.value);
	}

	onUploadDateChange(data: any) {
		let dateFormat = moment(data).format();
		this.medicalRecordFormGroup.controls.uploaded_date.setValue(dateFormat);
	}

	fileProcessed(data: { id: string; data: any }) {
		if (data.id) {
			this.medicalRecordFormGroup.controls.addedFiles.setValue([parseInt(data.id)]);
		}
		this.showDocumentMandatory = false;
	}

	removedDocs(imageId: string) {
		let removeId: any = parseInt(imageId);
		this.sharedWrapperService.deleteMedicalDocument(imageId).subscribe({
			next: () => {
				let formValue = Array.isArray(this.medicalRecordFormGroup.controls.addedFiles.value)
					? this.medicalRecordFormGroup.controls.addedFiles.value
					: [];
				const removeIndex = formValue.findIndex(ele => ele === removeId);
				if (removeIndex != -1) {
					formValue = formValue.splice(removeIndex, 0);
				}
				this.medicalRecordFormGroup.controls.addedFiles.setValue(formValue);
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	public fileDeleting() {
		this.medicalRecordFormGroup.controls.addedFiles.setValue([]);
	}

	onDeletePDF(pdfList: IBucketAttachment[]) {
		let documentId = pdfList[0].id.toString();
		this.sharedWrapperService.deleteMedicalDocument(documentId).subscribe({
			next: () => {
				this.medicalRecord.images = [];
				this.medicalRecordFormGroup.controls.addedFiles.setValue([]);
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

	public updateMedicalRecord() {
		this.isLoading = true;

		this.showDocumentMandatory = !this.medicalRecordFormGroup.controls.addedFiles.value?.length;
		if (this.medicalRecordFormGroup.invalid || this.showDocumentMandatory) {
			this.isLoading = false;
			return;
		}

		if (!this.formService.compareValues(this.medicalRecordFormGroup.getRawValue())) {
			let selectedDate = this.medicalRecordFormGroup.controls.uploaded_date.value ?? getCurrentDateTime("DD-MM-YYYY");
			let selectedTime = this.medicalRecordFormGroup.controls.uploaded_time.value ?? getCurrentDateTime("HH:mm a");
			let recordUploadDate = formatDate(selectedDate, DAYJS_DATE_FORMAT);
			let recordUploadTime = `${selectedTime.split(" ")[0]}:00`;
			recordUploadTime = recordUploadTime
				.split(":")
				.map((num: any) => num.slice(0, 2).padStart(2, "0"))
				.join(":");

			this.medicalRecordFormGroup.controls.uploaded_date_time.setValue(`${recordUploadDate} ${recordUploadTime}`);
			let formData = PatientMedicalRecordPayload.mapFromFormModel(
				this.medicalRecordFormGroup.getRawValue() as MedicalRecordFormModel
			);

			this.opdWrapperService.updateMedicalRecord(this.data.recordId, formData).subscribe({
				next: () => {
					const message = this.translocoService.translate("Medical record updated successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(message);
					this.matDialogRef.close(true);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
		}
	}

	public getFile(fileId: number, mimeType: string) {
		this.isLoading = true;
		this.sharedService
			.getDocuments(mimeType, `patient_order/patient_bucket/${fileId}/download`)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.fileBlob = res;
					this.filePath = URL.createObjectURL(res);
				},
				error: err => {}
			});
	}

	getTotalPages() {
		if (this.pdfViewerComponent) {
			setTimeout(() => {
				this.totalPages = this.pdfViewerComponent.pdfViewer.pdfDocument?._pdfInfo?.numPages ?? 1;
			}, 500);
		}
	}

	nextPage(): void {
		if (this.currentPage < this.totalPages) {
			++this.currentPage;
		}
	}

	prevPage(): void {
		if (this.currentPage > 1) {
			--this.currentPage;
		}
	}

	firstPage(): void {
		this.currentPage = 1;
	}

	lastPage(): void {
		this.currentPage = this.totalPages;
	}

	onDownloadFile() {
		saveAs(this.fileBlob, this.medicalRecord.images[0].original_file_name);
	}

	onPrintPdf() {
		let pdfUrl = URL.createObjectURL(this.fileBlob);
		const printWindow = window.open(pdfUrl);
		if (printWindow) {
			printWindow.addEventListener(
				"load",
				function () {
					printWindow.print();
				},
				true
			);
		}
	}
}
