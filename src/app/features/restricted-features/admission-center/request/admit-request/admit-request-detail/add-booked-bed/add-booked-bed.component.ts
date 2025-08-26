import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import {
	AdmissionCenterBookbedForm,
	AdmissionCenterBookbedFormModel
} from "@shared/models/forms/admission-center-book-bed";
import { AdmissionCenterBookBedPayload } from "@shared/models/payload/admission-center-book-bed.payload";
import { WardSetupBedViewModel } from "@shared/models/view/ward-setup-bed.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AdmitRequestWrapperService } from "@shared/services/local-services/wrapper/admit-request-wrapper.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";

@Component({
	selector: "app-add-booked-bed",
	templateUrl: "./add-booked-bed.component.html",
	styleUrls: ["./add-booked-bed.component.scss"]
})
export class AddBookedBedComponent extends BaseComponent implements OnInit {
	bookBedFormGroup: FormGroup<AdmissionCenterBookbedForm>;
	bedData: WardSetupBedViewModel;
	public isLoading = false;

	fileReset: boolean = false;
	public uploadDocumentEnum = UploadDocumentEnum;
  public docFileId: number;
  public fileUploadLoading = false;

	constructor(
		@Inject(MAT_DIALOG_DATA) public dialogInjectData: any,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<AddBookedBedComponent>,
		private utilityService: UtilityService,
		private admitRequestWrapperService: AdmitRequestWrapperService,
		private formService: FormService,
		private fb: FormBuilder,
    private sharedWrapperService: SharedWrapperService,
	) {
		super();
		this.bedData = this.dialogInjectData.bedData;
	}
	ngOnInit(): void {
		this.bookBedFormGroup = this.fb.group<AdmissionCenterBookbedForm>(new AdmissionCenterBookbedForm());
		this.bookBedFormGroup.controls.bed_id.setValue(this.bedData.bed_id);
	}

	public fileProcessed(data: { id: string; data: any }) {
		if (data.id) {
      this.docFileId = Number(data.id);
		}
	}
  
  public fileRemoved(bucketId: string) {
    if (!bucketId) return;

    this.sharedWrapperService.deleteBucketFileParent(parseInt(bucketId))
      .pipe(
        this.pickFirstOrUntil(),
      ).subscribe({
        next: (res) => {
          console.log(res);
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

	public onSubmitWard() {
		this.bookBedFormGroup.markAllAsTouched();
		if (this.bookBedFormGroup.invalid) {
			this.utilityService.scrollToError();
			return;
		}
		let payload = AdmissionCenterBookBedPayload.mapFromFormModel(
			this.bookBedFormGroup.getRawValue() as AdmissionCenterBookbedFormModel
		);
		this.isLoading = true;

		this.admitRequestWrapperService
			.updateBookedbed(this.dialogInjectData.admitRequestId, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("bed_booked_successfully", {}, "admissionCenter");
					this.utilityService.showSnackBarCloseLabel(successMessage);
          this.updateDocumentParent(res.id);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}


	public close(value = false) {
		this.matDialogRef.close(value);
	}

  private updateDocumentParent(bookedBedId: number) {
    if(!this.docFileId) {
      this.close(true);
      return; 
    } 

		const documentBucketId = [this.docFileId];

		this.sharedWrapperService
			.updateBucketFileParent(bookedBedId, documentBucketId)
			.subscribe({
				next: res => {
					this.close(true);
				},
				error: err => {
					this.close(true);
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

}
