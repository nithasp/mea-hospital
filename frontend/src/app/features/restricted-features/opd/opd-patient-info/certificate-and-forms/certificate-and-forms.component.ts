import { finalize, forkJoin, merge } from "rxjs";
import { cloneDeep } from "lodash";

import { Component, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { LanguagePrintModelComponent } from "@shared/components/feature/language-print-model/language-print-model.component";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OpdCertificateFormEnum } from "@shared/enums/opd-certificate-forms-type.enum";
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { isBefore, removeEmptyOrNullFromObject } from "@shared/functions";
import {
	CertAndFormGroup,
	CertAndFormPatchData,
	InsuranceConsentFormModel,
	MedCertMeaFormModel,
	MedCertMotherAndChildFormModel,
	ReferralFormModel,
	ReimbursementFormModel
} from "@shared/models/forms/opd-certificate-and-form.form";
import { PatientOrderCertificatePayload } from "@shared/models/payload/patient-certificate-and-forms.payload";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { ReferralFormV2ViewModel } from "@shared/models/view/patient-certificate-and-forms.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PatientCertificateAndFormsWrapperService } from "@shared/services/local-services/wrapper/patient-certificate-and-forms-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-certificate-and-forms",
	templateUrl: "./certificate-and-forms.component.html",
	styleUrls: ["./certificate-and-forms.component.scss"]
})
export class CertificateAndFormsComponent extends BaseComponent implements OnInit {
	public opdCertificateFormEnum = OpdCertificateFormEnum;
	public certificatesAndFormsGroupArray: FormArray<FormGroup<CertAndFormGroup>>;
	public currentPatientVisit: VisitViewModel;
	public isSubmitting = false;
	public isLoading: boolean = false;
	public isPageLoading: boolean = true;
	public certificateAndFormLists: Array<
		| MedCertMeaFormModel
		| MedCertMotherAndChildFormModel
		| ReimbursementFormModel
		| InsuranceConsentFormModel
		| ReferralFormModel
		| ReferralFormV2ViewModel
	> = [];
	public certAndFormModes = Object.freeze({
		view: "view",
		add: "add",
		edit: "edit"
	});
	public physicalTherapistData: any;
	public certificateFormData: any;
	public certFormsOptions: Array<AutoCompleteOption<any>> = [];
	public languageFormChangeValue!: any;
	public currentRoute: string;
	public isViewOnly: boolean = false;
	// for template cer
	public languageOptions: Array<AutoCompleteOption<any>> = [];
	public selectedCert: FormControl<number | null> = new FormControl();
	public templateCertificateControl: FormControl<number | null> = new FormControl();
	public checkupFormEN: Array<AutoCompleteOption<any>> = [];
	public checkupFormTH: Array<AutoCompleteOption<any>> = [];
	public certificatelangControl: FormControl<string | null> = new FormControl();
	public certificateTypeControl: FormControl<number | null> = new FormControl();

	public isEnumLoading: boolean = true;

	constructor(
		private translocoService: TranslocoService,
		private formBuilder: FormBuilder,
		private patientCertificateAndFormWrapperService: PatientCertificateAndFormsWrapperService,
		private utilityService: UtilityService,
		private opdRequestStateService: OPDRequestStateService,
		private sharedWrapperService: SharedWrapperService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private activeRoute: ActivatedRoute,
		private matDialog: MatDialog
	) {
		super();
	}

	ngOnInit() {
		this.currentRoute = this.router.routerState.snapshot.url;
		this.isViewOnly = this.activeRoute.snapshot.data["isViewOnly"];
		if (this.currentRoute.includes("doctor-opd") || this.currentRoute.includes("nurse-opd")) {
			this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
					this.initiatePage();
				}
				if (res?.isBillPaid) this.isViewOnly = true;
			});
		} else if (this.currentRoute.includes("ipd-nurse") || this.currentRoute.includes("ipd-doctor")) {
			this.ipdRequestStateService._currentIPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.currentPatientVisit = res;
					this.initiatePage();
				}
			});
		}

		if (this.currentRoute.includes("patient-review")) {
			merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
				.pipe(this.pickUntil())
				.subscribe(res => {
					if (res) {
						this.currentPatientVisit = res;
						this.initiatePage();
					}
				});
		}

		this.ipdRequestStateService._ipdConfig$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.isSaveAllTriggered) this.saveAll();
		});
	}

	get currentAdmissionDetails(): IPDDoctorPatientListViewModel | null {
		return this.ipdRequestStateService.currentIPDAdmission;
	}

	private initiatePage() {
		this.getEnumData();
		this.getCertificateDataByVisit();
	}

	public initializeCertAndForms() {
		this.certificatesAndFormsGroupArray = this.formBuilder.array<FormGroup<CertAndFormGroup>>([]);
		this.addCertificateAndFormSection();
	}

	public addCertificateAndFormSection() {
		const newSection = this.formBuilder.group<CertAndFormGroup>(new CertAndFormGroup());
		newSection.controls.certAndLangSelector.controls.certAndFormMode.setValue(this.certAndFormModes.add);
		this.certificatesAndFormsGroupArray.push(newSection);
	}

	public onCertificateAndFormChange(selectedValue: string) {}

	public languageFormChange(selectedValue: string) {
		this.languageFormChangeValue = selectedValue;
	}

	public saveAll() {
		if (
			!this.certificatesAndFormsGroupArray.controls[0].controls.certAndLangSelector.controls.certAndFormTypeId.value
		) {
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate("Please select Form", {}, "opd"),
				"error"
			);
			return;
		}

		this.isSubmitting = true;
		const formModel: any[] = [];
		this.certificatesAndFormsGroupArray.controls.forEach(row => formModel.push(row.controls));

		const payload = PatientOrderCertificatePayload.mapFromFormModel(formModel);

		this.patientCertificateAndFormWrapperService
			.onCreateCertificateForms(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: res => {
					const successMessage = this.translocoService.translate("certificate_saved_successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(successMessage.toString());
					this.getCertificateDataByVisit();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	getCertificateDataByVisit() {
		this.isPageLoading = true;

		let getCertificate = this.patientCertificateAndFormWrapperService.getCertificateDataByVisit(
			this.currentPatientVisit.visitOriginValue === "OPD"
				? this.currentPatientVisit.visitIdUlid
				: (this.currentAdmissionDetails?.an as string),
			this.currentPatientVisit.visitOriginValue
		);
		// if patient-review, get certificate data by visit id on both OPD and IPD
		if (this.currentRoute.includes("patient-review")) {
			const getIPDCertificate = this.patientCertificateAndFormWrapperService.getCertificateDataByVisit(
				this.currentPatientVisit.visitIdUlid,
				"IPD"
			);

			const getOPDCertificate = this.patientCertificateAndFormWrapperService.getCertificateDataByVisit(
				this.currentPatientVisit.visitIdUlid,
				"OPD"
			);

			getCertificate = merge(getIPDCertificate, getOPDCertificate);
		}

		getCertificate
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isPageLoading = false))
			)
			.subscribe({
				next: (res: any) => {
					const responseData: any = Object.entries(cloneDeep(res.data));
					responseData.sort((a: any, b: any) => {
						return isBefore(a[1]?.created_at, b[1]?.created_at) ? 1 : -1;
					});
					const sortData: any = [];
					responseData.map((item: any) => {
						let acc: any = {};
						acc[item[0]] = item[1];
						sortData.push(acc);
					}, {});
					setTimeout(() => {
						this.certificateFormData = sortData;

						if (Object.keys(removeEmptyOrNullFromObject(res.data)).length) {
							this.certificatesAndFormsGroupArray = CertAndFormPatchData.mapFromViewModel(this.certificateFormData);
						} else {
							this.initializeCertAndForms();
						}
					}, 500);
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
					this.initializeCertAndForms();
				}
			});
	}

	toggleEditMode(index: number) {
		this.certificatesAndFormsGroupArray
			.at(index)
			.controls.certAndLangSelector.controls.certAndFormMode.setValue("edit");
	}

	public deleteForm(index: number) {
		this.certificatesAndFormsGroupArray.removeAt(index);
	}

	getEnumData() {
		forkJoin([
			this.sharedWrapperService.getEnumType({
				page_no: 1,
				page_size: 30,
				is_active: 1,
				enum_type: EnumTypesApiEnum.CERTIFICATE_FORMS
			}),
			this.sharedWrapperService.getEnumType({
				page_no: 1,
				page_size: 30,
				is_active: 1,
				enum_type: EnumTypesApiEnum.LANGUAGE_TEMPLATE
			}),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.CHECKUP_FORM_EN }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.CHECKUP_FORM_TH })
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isEnumLoading = false))
			)
			.subscribe({
				next: ([certFormsOptions, langOptions, checkupFormEN, checkupFormTH]) => {
					this.certFormsOptions = certFormsOptions ?? [];
					this.languageOptions = langOptions;
					this.checkupFormEN = checkupFormEN;
					this.checkupFormTH = checkupFormTH;
					// Set default language to EN
					this.templateCertificateControl.setValue(this.languageOptions[0].id);
					this.certificatelangControl.setValue(this.languageOptions[0].value as string);
				}
			});
	}

	onCertificateLangChange(selectedLangId: any) {
		if (selectedLangId.value === LanguageValueEnum.ENGLISH) {
			this.certFormsOptions = this.checkupFormEN;
		} else if (selectedLangId.value === LanguageValueEnum.THAI) {
			this.certFormsOptions = this.checkupFormTH;
		}
		this.certificatelangControl.setValue(selectedLangId.value);
		this.selectedCert.setValue(null);
	}

	onCertificateTemplateChange(data: any) {
		this.selectedCert.setValue(data.id);
	}

	onPrintCertificateTemplate() {
		const dialogRef = this.matDialog.open(LanguagePrintModelComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				fetchApi: this.printCertificateFormTemplate,
				filters: {}
			}
		});
	}

	public printCertificateFormTemplate = () => {
		const filters = {
			lang: this.certificatelangControl.value!,
			type_id: this.selectedCert.value!
		};
		return this.patientCertificateAndFormWrapperService.certificateFromPrintTemplate(filters);
	};
}
