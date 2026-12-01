import { finalize } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DepartmentFormModalComponent } from "@shared/components/feature/department-view/department-form-modal/department-form-modal.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { formatPhoneNumber } from "@shared/functions/utility.functions";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { ICommonFilters } from "../../core/interfaces/base/IFilters";
import { IDropdownItem } from "../../core/interfaces/http/IDropdownItem";
import { DocumentSignerForm, DocumentSignerFormModel } from "../../core/models/forms/documentSigner.form";
import {
	AddDocumentSignerPayload,
	UpdateDocumentSignerPayload
} from "../../core/models/payloads/documentSigner.payload";
import { DocumentSignerViewModel } from "../../core/models/views/documentSigner.view";
import { DocumentSignerWrapperService } from "../../core/services/wrapper/document-signer-wrapper.service";
import { MasterDataWrapperService } from "../../core/services/wrapper/master-data-wrapper.service";

@Component({
	selector: "app-document-signer-form-modal",
	templateUrl: "./document-signer-form-modal.component.html",
	styleUrls: ["./document-signer-form-modal.component.scss"]
})
export class DocumentSignerFormModalComponent extends BaseComponent implements OnInit {
	formGroup: FormGroup<DocumentSignerForm>;

	isLoading = true;
	isSubmitting = false;

	workTypes: AutoCompleteOption<IDropdownItem>[] = [];

	activeLanguage = TranslationLanguageEnum.ENGLISH;

	translationLanguageEnum = TranslationLanguageEnum;
	isEditMode = this.data.isEditMode;
	formatPhoneNumber = formatPhoneNumber;

	pageConfig: ICommonFilters = {
		per_page: DEFAULT_PAGE_SIZE,
		page: 1
	};

	constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<DepartmentFormModalComponent>,
		private documentSignerWrapperService: DocumentSignerWrapperService,
		private masterDataWrapperService: MasterDataWrapperService,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: string;
			selectedDocumentSigner?: DocumentSignerViewModel;
		}
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.getWorkTypes();
	}

	initializeForm() {
		this.formGroup = this.fb.group<DocumentSignerForm>(new DocumentSignerForm());

		if (this.data.selectedDocumentSigner) {
			this.formGroup.patchValue(DocumentSignerFormModel.mapFromViewModel(this.data.selectedDocumentSigner));
		}
		if (this.data.isEditMode) {
			this.formService.setInitialFormValue(this.formGroup.value);
		}
	}

	onFocusPhone(val: any) {
		const phone = this.formGroup.controls.phoneNumber.value;
		const newPhone = phone ? phone.replaceAll("-", "") : phone;
		this.formGroup.controls.phoneNumber.patchValue(newPhone);
	}

	onBlurPhone(val: any) {
		const phone = this.formGroup.controls.phoneNumber.value || "";
		this.formGroup.controls.phoneNumber.patchValue(this.formatPhoneNumber(phone));
	}

	submit() {
		this.formGroup.markAllAsTouched();

		if (
			this.formGroup.invalid ||
			(this.data.isEditMode && this.formService.compareValues(this.formGroup.value, this.matDialogRef))
		) {
			return;
		}
		this.isSubmitting = true;
		if (this.isEditMode) {
			const payload = UpdateDocumentSignerPayload.mapFromFormModel(
				this.formGroup.getRawValue() as DocumentSignerFormModel
			);
			this.masterDataWrapperService
				.updateDocumentSigner(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel("Document Signer updated successfully");
						this.matDialogRef.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		} else {
			const payload = AddDocumentSignerPayload.mapFromFormModel(
				this.formGroup.getRawValue() as DocumentSignerFormModel
			);
			this.documentSignerWrapperService
				.addDocumentSigner(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						const successMessage = this.data.isEditMode
							? this.translocoService.translate("Document Signer updated successfully", {}, "setting")
							: this.translocoService.translate("Document Signer added successfully", {}, "setting");
						this.utilityService.showSnackBarCloseLabel(successMessage);
						this.matDialogRef.close(response);
					},
					error: err => this.utilityService.displayErrorSnackbar(err)
				});
		}
	}

	private getWorkTypes() {
		this.documentSignerWrapperService.getWorkTypes().subscribe({
			next: response => {
				this.workTypes = this.isEditMode
					? response.filter(item => item.id === this.data.selectedDocumentSigner?.workTypeId)
					: response;
			}
		});
	}
}
