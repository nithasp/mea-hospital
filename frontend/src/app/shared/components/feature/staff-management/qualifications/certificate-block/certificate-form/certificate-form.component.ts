import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { addFile, removeFile } from "@shared/functions/file-pond-utility-fuction";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import { validatorFnType } from "@shared/models/computed-types/types";
import { CertificateForm, CertificateFormModel } from "@shared/models/forms/certificate.form";
import { CertificateViewModel } from "@shared/models/view/certificate.view";
import { FormService } from "@shared/services/global-services/base/form.service";

@Component({
	selector: "app-certificate-form",
	templateUrl: "./certificate-form.component.html",
	styleUrls: ["./certificate-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class CertificateFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() isPopupView = false;
	@Input() showAddMoreOption = false;
	@Input() certificateData: CertificateViewModel;
	@Input() companyId: string | null;

	//reset upload image
	resetImagePond: boolean = false;

	todayDate = getCurrentDateTime();
	locallyAddedCertificates: Array<CertificateFormModel> = [];
	deletedCertificates: Array<string> = [];

	uploadImageEnum = UploadImageEnum;

	certificateFormGroup: FormGroup<CertificateForm>;
	imageEdit: boolean = true;

	editIndex: number;

	constructor(private fb: FormBuilder, private changeDetectorRef: ChangeDetectorRef, private formService: FormService) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	initializeForm() {
		this.certificateFormGroup = this.fb.group<CertificateForm>(new CertificateForm());
		if (!this.showAddMoreOption && this.certificateData) {
			this.certificateFormGroup.patchValue(CertificateFormModel.mapFromViewModel(this.certificateData));
			this.certificateFormGroup.controls.addedCertificate.patchValue([]);
			this.formService.setInitialFormValue(this.certificateFormGroup.value);
		}
	}

	addNewForm(isEditMode?: boolean) {
		this.certificateFormGroup.markAllAsTouched();
		if (this.certificateFormGroup.invalid) {
			return;
		}
		if (isEditMode) {
			this.locallyAddedCertificates.splice(
				this.editIndex,
				1,
				CertificateFormModel.mapFromViewModel(this.certificateFormGroup.value as CertificateViewModel)
			);
		} else {
			this.locallyAddedCertificates.push(
				CertificateFormModel.mapFromViewModel(this.certificateFormGroup.value as CertificateViewModel)
			);
		}
		this.resetImagePond = !this.resetImagePond;
		this.changeDetectorRef.detectChanges();
		this.resetForm();
	}

	editClickHandler(data: { index: number | null; certificate: CertificateViewModel | CertificateFormModel | null }) {
		this.editIndex = data.index as number;
		this.certificateFormGroup.patchValue(data.certificate as CertificateFormModel);
		this.certificateFormGroup.controls.addedCertificate.patchValue([]);
		this.imageEdit = !this.imageEdit;
	}

	resetForm() {
		this.editIndex = -1;
		this.certificateFormGroup.reset();
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedCertificates[index] && !isNullOrUndefined(this.locallyAddedCertificates[index].idUlid)) {
			this.deletedCertificates.push(this.locallyAddedCertificates[index].idUlid as string);
		}
		this.locallyAddedCertificates.splice(index, 1);
	}

	fileRemoved(imageId: string) {
		removeFile(
			imageId,
			this.certificateFormGroup.controls.deletedCertificate,
			this.certificateFormGroup.controls.documents,
			this.certificateFormGroup.controls.addedCertificate
		);
	}

	fileProcessed(data: { serverId: string; data: any }) {
		addFile(data.serverId, this.certificateFormGroup.controls.addedCertificate);
	}

	certificateFormValue: validatorFnType<FormGroup<CertificateForm>> = () => ({
		group: this.certificateFormGroup,
		fields: ["documents", "expireDate", "issueDate", "number", "title"]
	});
}
