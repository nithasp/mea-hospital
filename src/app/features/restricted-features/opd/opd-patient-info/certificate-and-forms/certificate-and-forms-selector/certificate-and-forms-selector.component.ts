import { finalize } from "rxjs";

import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH, MODAL_WIDTH_SM } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { CertAndFormGroup, LangAndCertSelectorForm } from "@shared/models/forms/opd-certificate-and-form.form";
import { PatientOrderCertificatePayload } from "@shared/models/payload/patient-certificate-and-forms.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { PatientCertificateAndFormsWrapperService } from "@shared/services/local-services/wrapper/patient-certificate-and-forms-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { CertificatePrintModalComponent } from "../certificate-print-modal/certificate-print-modal.component";
import { CertificatePrintOptionDialogComponent } from "../certificate-print-option-dialog/certificate-print-option-dialog.component";
import { ProstheticDentistryDialogComponent } from "../prosthetic-dentistry-dialog/prosthetic-dentistry-dialog.component";

@Component({
	selector: "app-certificate-and-forms-selector",
	templateUrl: "./certificate-and-forms-selector.component.html",
	styleUrls: ["./certificate-and-forms-selector.component.scss"]
})
export class CertificateAndFormsSelectorComponent extends BaseComponent implements OnInit {
	@Input() certAndFormGroup: FormGroup<CertAndFormGroup>;
  @Input() isViewOnly: boolean=false;
	@Input() formModeTypes: { view: string; add: string; edit: string };
	@Input() certFormsOptions: Array<AutoCompleteOption<any>> = [];
	@Input() certificatesAndFormsGroupArray: FormArray<FormGroup<CertAndFormGroup>>;
	@Output() certificateAndFormChange = new EventEmitter<string>();
	@Output() languageChange = new EventEmitter<any>();
	public languageOptions: Array<AutoCompleteOption<any>> = [];
	public isLoading: boolean = false;
	public certificateType: string;
	public selectedCert: FormControl<number | null> = new FormControl();

	constructor(
		private matDialog: MatDialog,
		private formBuilder: FormBuilder,
		private translocoService: TranslocoService,
		private cdr: ChangeDetectorRef,
		private patientCertificateAndFormWrapperService: PatientCertificateAndFormsWrapperService,
		private formService: FormService,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.getEnumData();
		this.initializeCertAndFormSelectorForm();

		this.langAndCertSelectorForm.controls.certAndFormTypeId.valueChanges
			.pipe(this.pickUntil())
			.subscribe(val => this.selectedCert.setValue(val));
	}

	get langAndCertSelectorForm(): FormGroup<LangAndCertSelectorForm> {
		return this.certAndFormGroup.controls.certAndLangSelector as FormGroup<LangAndCertSelectorForm>;
	}

	get isUpdate(): boolean {
		return !!this.certAndFormGroup.controls.certAndForm.controls["id"]?.value;
	}

	initializeCertAndFormSelectorForm() {
		if (!this.certAndFormGroup?.controls) {
			this.certAndFormGroup.controls.certAndLangSelector = this.formBuilder.group<LangAndCertSelectorForm>(
				new LangAndCertSelectorForm()
			);
			this.certAndFormGroup.updateValueAndValidity();
		}

		this.selectedCert.setValue(this.langAndCertSelectorForm.controls.certAndFormTypeId.value);
	}

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({
				page_no: 1,
				page_size: 30,
				is_active: 1,
				enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.languageOptions = res ?? [];
					this.setDefaultLanguage();
				}
			});
	}

	openProstheticDialog() {
		this.matDialog
			.open(ProstheticDentistryDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH
			})
			.afterClosed();
	}

	openPrintDialog() {
		if (!this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeId.value) {
			return;
		}
		const certFormData = this.certAndFormGroup.controls.certAndForm.getRawValue();
		const certFormType = this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormTypeValue.value;
		const selectedLang = this.certAndFormGroup.controls.certAndLangSelector.controls.languageValue.value;
		this.matDialog
			.open(CertificatePrintOptionDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					isMultiple: false,
					certFormType,
					certFormData,
					selectedLang
				}
			})
			.afterClosed();
	}

	public openPrintModal() {
		if (!this.certAndFormGroup.controls.certAndForm.controls["id"].value) {
			return;
		}
		this.matDialog.open(CertificatePrintModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				subMenuData: this.certificatesAndFormsGroupArray.getRawValue(),
				currentSelected: this.certAndFormGroup.getRawValue()
			}
		});
	}

	onCertificateChange(data: AutoCompleteOption<any> | AutoCompleteOption<any>[]) {
		const selectedData = data as AutoCompleteOption<any>;

		const formData = this.certificatesAndFormsGroupArray.getRawValue();

		const isAlreadyAvailable = formData.findIndex(row => row.certAndLangSelector.certAndFormTypeId === selectedData.id);

		if (isAlreadyAvailable === -1) {
			this.langAndCertSelectorForm.patchValue({
				certAndFormTypeId: selectedData.id as number,
				certAndFormTypeValue: selectedData.value as string
			});
		} else {
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate("form_already_selected", {}, "opd"),
				"error"
			);
		}
	}

	private setDefaultLanguage() {
		if (this.languageOptions && this.languageOptions.length > 0) {
			let defaultLang = this.languageOptions[0];

			const currentLangId =
				this.certAndFormGroup.value?.certAndForm?.view_language?.id ??
				this.langAndCertSelectorForm.controls.languageId.value;
			if (currentLangId) {
				defaultLang = this.languageOptions.find(item => item.id === currentLangId) || defaultLang;
			}

			if (typeof defaultLang.value === "string") {
				this.langAndCertSelectorForm.patchValue({
					languageId: defaultLang.id,
					languageValue: defaultLang.value
				});

				this.translocoService.setActiveLang(defaultLang.value.toLowerCase());
				this.languageChange.emit(defaultLang);
				this.cdr.detectChanges();
			}
		}

		this.formService.setInitialFormValue(this.certAndFormGroup.getRawValue());
	}

	onCertAndFormLangChange(selectedLang: AutoCompleteOption<any> | AutoCompleteOption<any>[]) {
		const selectedValue = (selectedLang as AutoCompleteOption<any>).value;
		if (typeof selectedValue === "string") {
			this.langAndCertSelectorForm.patchValue({
				languageValue: selectedValue
			});
			this.translocoService.setActiveLang(selectedValue.toLowerCase());
			this.languageChange.emit(selectedLang);
			this.cdr.detectChanges();
		}
	}

	onCancelCertificate() {
		this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormMode.setValue("view");
	}

	public certificateUpdate() {
		if (this.certAndFormGroup.invalid) {
			this.certAndFormGroup.markAllAsTouched();
			this.utilityService.scrollToError();
			return;
		}

		if (this.formService.compareValues(this.certAndFormGroup.getRawValue())) {
			this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormMode.setValue("view");
			return;
		}

		const certFormData = [this.certAndFormGroup.controls];
		const mappedPayload = PatientOrderCertificatePayload.mapFromFormModel(certFormData);
		this.isLoading = true;

		this.patientCertificateAndFormWrapperService
			.onUpdateAllCertificateForms(mappedPayload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("certificate_saved_successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(successMessage.toString());
					this.certAndFormGroup.controls.certAndLangSelector.controls.certAndFormMode.setValue("view");
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data)
			});
	}
}
