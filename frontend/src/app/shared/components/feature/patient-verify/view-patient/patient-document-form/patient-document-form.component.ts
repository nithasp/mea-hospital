import { CommonModule } from "@angular/common";
import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { UploadDocumentEnum, UploadImageEnum } from "@shared/enums/upload-file.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { addFile, removeFile } from "@shared/functions/file-pond-utility-fuction";
import { validatorFnType } from "@shared/models/computed-types/types";
import { PatientDocumentForm, PatientDocumentFormModel } from "@shared/models/forms/patient.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { PatientDocumentViewModel } from "@shared/models/view/patient.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { PatientDocumentCardComponent } from "./patient-document-card/patient-document-card.component";
import { FormActionWrapperComponent } from "../../../../wrapper/form-action-wrapper/form-action-wrapper.component";
import { InputTextComponent } from "../../../../../../ui/controls/input-text/input-text.component";
import { SelectComponent } from "../../../../../../ui/controls/select/select.component";
import { FileUploadComponent } from "../../../../wrapper/file-upload/file-upload.component";

@Component({
    selector: "app-patient-document-form",
    templateUrl: "./patient-document-form.component.html",
    styleUrls: ["./patient-document-form.component.scss"],
    standalone: true,
    providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }],
    imports: [
      CommonModule, 
      PatientDocumentCardComponent, 
      FormActionWrapperComponent, 
      InputTextComponent, 
      SelectComponent, 
      FileUploadComponent, 
      TranslocoModule
    ]
})
export class PatientDocumentFormComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() isPopupView = false;
	@Input() isEditMode = false;
	@Input() showAddMoreOption = true;
	@Input() documentData?: PatientDocumentViewModel[] = [];

	locallyAddedDocuments: PatientDocumentFormModel[] = [];
	locallyDeletedDocuments: string[] = [];

	formGroup: FormGroup<PatientDocumentForm>;

	uploadImageEnum = UploadImageEnum;
	uploadDocumentEnum = UploadDocumentEnum;
	imageReset: boolean = true;
	imageEdit: boolean = true;
	editIndex: number;
	currentDate = getCurrentDateTime();
	currentUser: AppUserViewModel;

	constructor(
		private fb: FormBuilder,
		private changeDetectorRef: ChangeDetectorRef,
		private autocompleteService: AutocompleteService,
		private authenticationService: AuthenticationService
	) {
		super();
	}

	paymentTypes = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.PAYMENT_TYPES);
	};

	documentType = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.DOCUMENT_TYPES);
	};

	ngOnInit() {
		this.initializeForm();
		this.getCurrentUser();
	}

	getCurrentUser() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe({
			next: userData => {
				this.currentUser = userData;
			}
		});
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	initializeForm() {
		this.formGroup = this.fb.group(new PatientDocumentForm());
		if (this.documentData?.length) {
			this.locallyAddedDocuments = this.documentData.map(item => PatientDocumentFormModel.mapFromViewModel(item));
		}
	}

	addNewForm(isEditMode?: boolean) {
		this.formGroup.markAllAsTouched();
		this.formGroup.updateValueAndValidity();
		if (this.formGroup.invalid) {
			return;
		}
		const formValue = this.formGroup.value as PatientDocumentFormModel;
		// formValue.documents = isEditMode
		// 	? [this.formGroup.controls.documents.value as unknown as IAttachment]
		// 	: this.formGroup.controls.documents.value;
		formValue.documents = this.formGroup.controls.documents.value;
		PatientDocumentFormModel.mapImages(formValue, formValue.documents);
		if (isEditMode) {
			this.locallyAddedDocuments.splice(this.editIndex, 1, formValue);
		} else {
			this.locallyAddedDocuments.push(formValue);
		}
		this.resetForm();
	}

	resetForm() {
		this.editIndex = -1;
		this.formGroup.reset();
		this.imageReset = !this.imageReset;
	}

	editClickHandler(data: { index: number | null; data: any }) {
		this.editIndex = data.index as number;
		this.formGroup.patchValue(data.data as PatientDocumentFormModel);
		if (Array.isArray(data.data?.documents)) {
			this.formGroup.controls.documents.patchValue(data.data?.documents[0] as IAttachment[]);
		} else {
			this.formGroup.controls.documents.patchValue(data.data?.documents);
		}
		this.imageEdit = !this.imageEdit;
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedDocuments[index].idUlid) {
			this.locallyDeletedDocuments.push(this.locallyAddedDocuments[index].idUlid as string);
		}
		this.locallyAddedDocuments.splice(index, 1);
		this.editIndex = -1;
		this.resetForm();
	}

	evidenceTypeSelectionChanged(
		selectedEvidenceType: Array<AutoCompleteOption<IMasterData>> | AutoCompleteOption<IMasterData>
	) {
		if (!Array.isArray(selectedEvidenceType)) {
			this.formGroup.patchValue({ evidenceValue: selectedEvidenceType?.value as string });
		}
	}

	fileRemoved(imageId: string) {
		removeFile(
			imageId,
			this.formGroup.controls.deletedDocuments,
			this.formGroup.controls.documents,
			this.formGroup.controls.addedDocuments
		);
	}

	fileAdded(imageId: string | null) {
		addFile(imageId, this.formGroup.controls.addedDocuments);
	}

	documentFormValue: validatorFnType<FormGroup<PatientDocumentForm>> = () => ({
		group: this.formGroup,
		fields: ["documents"]
	});
}
