import { EMPTY, tap } from "rxjs";
import { map } from "rxjs/operators";

import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	Input,
	OnChanges,
	OnInit,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { PayerType, PayerTypeApi } from "@shared/enums/payer-duplication.enum";
import { PaymentModeEnum, PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { UploadImageEnum } from "@shared/enums/upload-file.enum";
import { getCurrentDateTime, isBeforeDay, parseDate } from "@shared/functions/date.functions";
import { addFile, removeFile } from "@shared/functions/file-pond-utility-fuction";
import { validatorFnType } from "@shared/models/computed-types/types";
import {
	PatientMedBenefitCompanyContractForm,
	PatientMedBenefitForm,
	PatientMedBenefitFormModel,
	PatientMedBenefitGovermentForm,
	PatientMedBenefitInsuranceForm,
	SelfPayPaymentModeFormModel
} from "@shared/models/forms/patient.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IBillingCode, IPaymentTypes } from "@shared/models/interfaces/http/IPaymentTypes";
import { PaymentTypePayload } from "@shared/models/payload/payment-type.payload";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";
import { PatientMedBenefitViewModel } from "@shared/models/view/patient.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import {
	CorpPatientBillingCodeWrapperService
} from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import {
	GovernmentManagementWrapperServices
} from "@shared/services/local-services/wrapper/government-management-wrapper.services";
import {
	InsuranceManagementWrapperServices
} from "@shared/services/local-services/wrapper/insurance-management-wrapper.services";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { PaymentTypeWrapperService } from "@shared/services/local-services/wrapper/payment-type-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import {
	PatientMedicalBenefitCardComponent
} from "./patient-medical-benefit-card/patient-medical-benefit-card.component";
import { PayerGovenmentPlanItemViewModel } from "@shared/models/view/payer-govenment-mgmt-plan";
import { PayerInsurePlanItemViewModel } from "@shared/models/view/payer-insurance-mgmt.view";
import { PayerCorpPlanItemViewModel } from "@shared/models/view/payer-company-contract-mgmt.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-patient-medical-benefit-form",
	templateUrl: "./patient-medical-benefit-form.component.html",
	styleUrls: ["./patient-medical-benefit-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class PatientMedicalBenefitFormComponent extends BaseComponent implements OnInit, AfterViewInit, OnChanges {
	@ViewChild(PatientMedicalBenefitCardComponent) medicalBenefitCardComponent: PatientMedicalBenefitCardComponent;
	@Input() isPopupView = false;
	@Input() isMassAdd = false;
	@Input() isEditAllowed = true;
	@Input() isCreateVisitTab = false;
	@Input() showAddMoreOption = true;
	@Input() setDefaultCompanyName = true;
	@Input() medicalBenefitDetails?: PatientMedBenefitViewModel[] = [];
	@Input() visitMedicalBenefitDetails?: PatientMedBenefitViewModel[] = [];
	@Input() billingCodeValue?: string | null | number;
  @Input() isEditPlan: boolean = false;
	locallyAddedBenefits: PatientMedBenefitFormModel[] = [];
	locallyAddedVisitBenefits: PatientMedBenefitFormModel[] = [];
	locallyDeletedBenefits: PatientMedBenefitFormModel[] = [];
	@Input() currentDate = getCurrentDateTime();

	isPayerTypeChange: boolean;
	uploadImageEnum = UploadImageEnum;
	paymentTypeEnum = PaymentTypeEnum;
	billingCodeControl: FormControl<any | null> = new FormControl<string | null>(null);
	organizationId: string;

	patientMedicalBenefitFormGroup: FormGroup<PatientMedBenefitForm>;

	payerTypeToggle: boolean = true;
	imageReset: boolean = true;
	imageEdit: boolean = true;
	insContractResetFlag = false;
	govtContractResetFlag = false;
	ccPlanResetFlag = false;
	insPlanResetFlag = false;
	govtPlanResetFlag = false;
	editIndex: number;
	list: AutoCompleteOption<IBillingCode>[];
	billingCodesList: AutoCompleteOption<IBillingCode>[];
	public payerTypeDisplayOption: Array<AutoCompleteOption<any>> = [];
	public corporatePlanList: Array<AutoCompleteOption<any>> = [];
	public insurancePlanList: Array<AutoCompleteOption<any>> = [];
	public govermentPlanList: Array<AutoCompleteOption<any>> = [];
	public govermentNameList: Array<PayerGovenmentPlanItemViewModel> = [];
	public insuranceList: Array<PayerInsurePlanItemViewModel> = [];
	public corpCompanyList: Array<PayerCorpPlanItemViewModel>;
	public billingCodeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "code_id,english_name,local_name,catalog_price"
	};
	public companyNameFilter: ICommonFiltersV2 | any = {
		payer_type: PayerTypeApi.CORPORATE_COMPANY_CONTRACT,
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "company_name"
	};
	public insuranceNameFilter: ICommonFiltersV2 | any = {
		payer_type: PayerTypeApi.INSURANCE_MANAGEMENT,
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public govermentNameFilter: ICommonFiltersV2 | any = {
		payer_type: PayerTypeApi.GOVERNMENT_MANAGEMENT,
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	@ViewChild("corpcompanyName") corpcompanyName: SelectComponent;
	@ViewChild("insuranceCompanyName") insuranceCompanyName: SelectComponent;
	@ViewChild("govermentName") govermentName: SelectComponent;
	@ViewChild("corpplanName") corpplanName: SelectComponent;
	@ViewChild("insuranceplanName") insuranceplanName: SelectComponent;
	@ViewChild("govtplanName") govtplanName: SelectComponent;
	public pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public PatientBillingList: any[] = [];
	setDefaultBillingCode: boolean = true;
	payerTypeLink: string;
	insStartDate: string;
	insEndDate: string;
	corpStartDate: string;
	corpEndDate: string;

	constructor(
		private fb: FormBuilder,
		private changeDetectorRef: ChangeDetectorRef,
		private autocompleteService: AutocompleteService,
		private companyWrapperService: CompanyWrapperService,
		private paymentTypeWrapperService: PaymentTypeWrapperService,
		private payerTypeWrapperService: PayerTypeWrapperService,
		private patientBillingWrapperServices: CorpPatientBillingCodeWrapperService,
		private insuranceManagementWrapperServices: InsuranceManagementWrapperServices,
		private GovenmentManagementWrapperServices: GovernmentManagementWrapperServices,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
	) {
		super();
	}

	get isCompanyContractSelected(): boolean {
		return (
			this.patientMedicalBenefitFormGroup.controls.paymentTypeValue.value === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT
		);
	}

	get isGovermentSelected(): boolean {
		return (
			this.patientMedicalBenefitFormGroup.controls.paymentTypeValue.value === PaymentTypeEnum.GOVERNMENT_MANAGEMENT
		);
	}

	get isInsuranceSelected(): boolean {
		return this.patientMedicalBenefitFormGroup.controls.paymentTypeValue.value === PaymentTypeEnum.INSURANCE;
	}

	get insuranceFormGroup(): FormGroup<PatientMedBenefitInsuranceForm> {
		return this.patientMedicalBenefitFormGroup.controls
			.paymentTypeFormGroup as FormGroup<PatientMedBenefitInsuranceForm>;
	}

	get companyContractFormGroup(): FormGroup<PatientMedBenefitCompanyContractForm> {
		return this.patientMedicalBenefitFormGroup.controls
			.paymentTypeFormGroup as FormGroup<PatientMedBenefitCompanyContractForm>;
	}

	get govermentContractFormGroup(): FormGroup<PatientMedBenefitGovermentForm> {
		return this.patientMedicalBenefitFormGroup.controls
			.paymentTypeFormGroup as FormGroup<PatientMedBenefitGovermentForm>;
	}

	get idUlid(): string | null {
		return this.patientMedicalBenefitFormGroup.controls.idUlid.value;
	}

	paymentTypes = (pageConfig: ICommonFilters | any, search: string) => {
		if (!this.organizationId) {
			return EMPTY;
		}
		return this.paymentTypeWrapperService.getPaymentTypes(this.organizationId).pipe(
			tap(response => {
				const index = response.findIndex(item => item.value === PaymentTypeEnum.SELF_PAY);
				if (index > -1 && !this.medicalBenefitDetails?.length) {
					this.patientMedicalBenefitFormGroup.controls.paymentTypeId.patchValue(response[index].id as number);
					this.patientMedicalBenefitFormGroup.controls.paymentTypeValue.patchValue(response[index].value as string);
					this.patientMedicalBenefitFormGroup.controls.orgPaymentMethodIdUlid.patchValue(
						response[index].data.idUlid as string
					);
					this.patientMedicalBenefitFormGroup.controls.isActive.setValue(true);
					if (this.isCreateVisitTab) this.patientMedicalBenefitFormGroup.controls.isSelectedForVisit.setValue(true);
					this.locallyAddedBenefits = this.locallyAddedBenefits.concat([
						this.patientMedicalBenefitFormGroup.value as PatientMedBenefitFormModel
					]);
					this.patientMedicalBenefitFormGroup.reset();
				}
			}),
			map(response => response.filter(item => item.value !== PaymentTypeEnum.SELF_PAY))
		);
	};

	corporateCompany = (pageConfig: ICommonFilters, search: string) => {
		// Note: added static selected on top because we have to select bellow company id by default even if it exist on other pages except first page
		const companyId = this.companyContractFormGroup.controls.companyId.value || "01h6ef0xd7x973pqk8scanjgv2";
		pageConfig.q.selectedIdOnTop = companyId ? [companyId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		return this.paymentTypeWrapperService.getCompanyContractCompaniesAutocomplete(pageConfig).pipe(
			tap(response => {
				// Note: added static data as per requirement to select below company as default
				const defaultCompany = response.find(item => item.id === "01h6ef0xd7x973pqk8scanjgv2");
				if (
					defaultCompany &&
					this.setDefaultCompanyName &&
					((!this.editIndex && this.editIndex !== 0) || this.editIndex === -1)
				) {
					this.companyContractFormGroup.controls.companyId.patchValue(defaultCompany.id as string);
					this.companyContractFormGroup.controls.companyName.patchValue(defaultCompany.value as string);
					this.ccPlanResetFlag = !this.ccPlanResetFlag;
				}
			})
		);
	};

	corporateCompanyPlan = (pageConfig: ICommonFiltersV2, search: string) => {
		const planId = this.companyContractFormGroup.controls.companyPlanId.value;
		//pageConfig.q.selectedIdOnTop = planId ? [planId] : [];
		pageConfig = {
			...pageConfig,
			search_text: search
		};
		return this.payerTypeWrapperService.getCorporatePlanList(pageConfig).pipe(
			tap(response => {
				// // Note: added static data as per requirement to select below company plan as default
				// const defaultPlan = response.find(plan => plan.id === "01h6gk8gt95h948dbyfsbqv4s7");
				// if (
				// 	defaultPlan &&
				// 	this.setDefaultCompanyName &&
				// 	((!this.editIndex && this.editIndex !== 0) || this.editIndex === -1)
				// ) {
				// 	this.companyContractFormGroup.controls.companyPlanId.patchValue(defaultPlan.id as string);
				// 	this.companyContractFormGroup.controls.companyPlanName.patchValue(defaultPlan.value as string);
				// }
			})
		);
	};

	getCorporateCompanyPlan = (pageConfig: ICommonFilters, search: string) => {
		const planId = this.companyContractFormGroup.controls.companyPlanId.value;
		return;
	};

	corpPlanList(companyId: string) {
		this.pageConfig.company_id = companyId;
		this.payerTypeWrapperService
			.getCorporatePlanList(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
					let structure: any = [];
					if (response?.content?.length) {
						this.corpCompanyList = response.content;
						response.content.forEach((ele: any) => {
							let plans: any = {};
							plans.id = ele.id;
							(plans.value = ele.plan_name), structure.push(plans);
						});
						this.corporatePlanList = structure;
					} else {
						this.corporatePlanList = [];
						this.corpCompanyList = [];
						this.corpStartDate = "";
						this.corpEndDate = "";
					}
				},
				error: (err: any) => err
			});
	}

	insurncePlanList(companyId: string) {
		this.pageConfig.company_id = companyId;
		this.insuranceManagementWrapperServices
			.getInsurePlanList(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
					let structure: any = [];
					if (response?.content?.length) {
						this.insuranceList = response.content;
						response.content.forEach((ele: any) => {
							let plans: any = {};
							plans.id = ele.id;
							(plans.value = ele.plan_name), structure.push(plans);
						});
						this.insurancePlanList = structure;
					} else {
						this.insStartDate = "";
						this.insEndDate = "";
						this.insurancePlanList = [];
						this.insuranceList = [];
					}
				},
				error: err => err
			});
	}

	govtPlanList(companyId: string) {
		this.pageConfig.company_id = companyId;
		this.govermentContractFormGroup.controls.planId.reset();
		this.GovenmentManagementWrapperServices.getgovenmentPlanList(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
					let structure: any = [];
					if (response?.content?.length) {
						this.govermentNameList = response.content;
						response.content.forEach((ele: any) => {
							let plans: any = {};
							plans.id = ele.id;
							(plans.value = ele.plan_name), structure.push(plans);
						});
						this.govermentPlanList = structure;
					} else {
						this.payerTypeLink = "";
						this.govermentNameList = [];
						this.govermentPlanList = [];
					}
				},
				error: (err: any) => err
			});
	}

	billingCodeApi = (pageConfig: ICommonFiltersV2) => {
		return this.patientBillingWrapperServices.getatientBillingItemAutocomplete(pageConfig);
	};

	insuranceCompanies = (pageConfig: ICommonFilters, search: string) => {
		const insuranceCompanyId = this.insuranceFormGroup.controls.insuranceCompanyId.value;
		pageConfig.q.selectedIdOnTop = insuranceCompanyId ? [insuranceCompanyId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
		return this.paymentTypeWrapperService.getInsuranceCompaniesAutocomplete(pageConfig);
	};

	// insuranceContracts = (pageConfig: ICommonFilters, search: string) => {
	// 	const contractId = this.insuranceFormGroup.controls.contractId.value;
	// 	pageConfig.q.selectedIdOnTop = contractId ? [contractId] : [];
	// 	pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
	// 	return this.paymentTypeWrapperService.getInsuranceContractAutocomplete(
	// 		this.insuranceFormGroup.controls.insuranceCompanyId.value as string,
	// 		pageConfig
	// 	);
	// };

	// insurancePlans = (pageConfig: ICommonFilters, search: string) => {
	// 	const plan = this.insuranceFormGroup.controls.planId.value;
	// 	pageConfig.q.selectedIdOnTop = plan ? [plan] : [];
	// 	pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
	// 	return this.paymentTypeWrapperService.getInsurancePlanAutoComplete(
	// 		this.insuranceFormGroup.controls.contractId.value as string,
	// 		pageConfig
	// 	);
	// };

	ngOnInit() {
		this.getCompanyDetails();
		this.initializeForm();
		this.payerTypeDisplayOption = [
			{
				id: PayerType.INSURANCE_MANAGEMENT,
				value: "Insurance Management",
				data: { API_router: PayerTypeApi.INSURANCE_MANAGEMENT }
			},
			{
				id: PayerType.CORPORATE_COMPANY_CONTRACT,
				value: "Corporate Company Contract",
				data: { API_router: PayerTypeApi.CORPORATE_COMPANY_CONTRACT }
			},
			{
				id: PayerType.GOVERNMENT_MANAGEMENT,
				value: "Government Management",
				data: { API_router: PayerTypeApi.GOVERNMENT_MANAGEMENT }
			}
		];
	}

	public companyNameFromApi = (filters: ICommonFiltersV2 | any) => {
		return this.payerTypeWrapperService.getCompanyContractForAutocomplete(filters);
	};

	public insuranceNameFromApi = (filters: ICommonFiltersV2 | any) => {
		return this.payerTypeWrapperService.getInsuranceForAutocomplete(filters);
	};

	public govertmentNameFromApi = (filters: ICommonFiltersV2 | any) => {
		return this.payerTypeWrapperService.getGovernmentForAutocomplete(filters);
	};

	patchMedicalBenefitValuesValues() {
		this.setDefaultBillingCode = false;
		this.billingCodeControl.patchValue(this.billingCodeValue as number);
		if (this.medicalBenefitDetails?.length) {
			this.locallyAddedBenefits = this.locallyAddedBenefits.concat(
				this.medicalBenefitDetails.map(item => PatientMedBenefitFormModel.mapFromViewModel(item))
			);

			if(this.visitMedicalBenefitDetails?.length) {
				this.locallyAddedVisitBenefits = (this.visitMedicalBenefitDetails ?? []).map(item => PatientMedBenefitFormModel.mapFromViewModel(item));

				this.locallyAddedBenefits.forEach(_p => _p.isSelectedForVisit = !!this.locallyAddedVisitBenefits.find(_v =>
					_v.parentPpmIdUlid === _p.idUlid ||
					(
						_v.paymentTypeFormGroup?.planId === _p.paymentTypeFormGroup?.planId &&
						_v.paymentTypeValue !== PaymentTypeEnum.SELF_PAY
					)
				));
			}
		}
		this.billingCodeControl.updateValueAndValidity();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes && (changes["medicalBenefitDetails"]?.currentValue || changes["visitMedicalBenefitDetails"]?.currentValue)) {
			this.patchMedicalBenefitValuesValues();
		}
	}

	getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data?.idUlid) {
						return;
					}
					this.organizationId = data?.idUlid;
					this.payerTypeToggle = !this.payerTypeToggle;
				}
			});
	}

	ngAfterViewInit() {
		this.changeDetectorRef.detectChanges();
	}

	initializeForm() {
		this.patientMedicalBenefitFormGroup = this.fb.group(new PatientMedBenefitForm());
	}

	paymentTypeSelectionChanged(
		selectedPaymentType: Array<AutoCompleteOption<IPaymentTypes>> | AutoCompleteOption<IPaymentTypes>
	) {
		if (!Array.isArray(selectedPaymentType)) {
			this.isPayerTypeChange = selectedPaymentType.value === PaymentTypeEnum.INSURANCE;
			this.changeDetectorRef.detectChanges();
			this.patientMedicalBenefitFormGroup.patchValue({ paymentTypeValue: selectedPaymentType.value as string });
			this.patientMedicalBenefitFormGroup.patchValue({
				orgPaymentMethodIdUlid: selectedPaymentType.data.idUlid as string
			});
			this.patientMedicalBenefitFormGroup.controls.addedDocument.patchValue([]);
			this.setPaymentTypeFormGroup();
		}
	}

	setPaymentTypeFormGroup() {
		if (this.isCompanyContractSelected) {
			this.patientMedicalBenefitFormGroup.controls.paymentTypeFormGroup = this.fb.group(
				new PatientMedBenefitCompanyContractForm()
			);
		} else if (this.isInsuranceSelected) {
			this.patientMedicalBenefitFormGroup.controls.paymentTypeFormGroup = this.fb.group(
				new PatientMedBenefitInsuranceForm()
			);
		} else if (this.isGovermentSelected) {
			this.patientMedicalBenefitFormGroup.controls.paymentTypeFormGroup = this.fb.group(
				new PatientMedBenefitGovermentForm()
			);
		}
		this.patientMedicalBenefitFormGroup.controls.paymentTypeFormGroup.updateValueAndValidity();
		this.patientMedicalBenefitFormGroup.updateValueAndValidity();
	}

	addNewForm(isEditMode?: boolean) {
		this.patientMedicalBenefitFormGroup.markAllAsTouched();
		this.patientMedicalBenefitFormGroup.updateValueAndValidity();
		if (this.patientMedicalBenefitFormGroup.invalid) {
			return;
		}
		const formValue = this.patientMedicalBenefitFormGroup.getRawValue() as PatientMedBenefitFormModel;

		const duplicationCheck = (_plan: PatientMedBenefitFormModel, _formValue: PatientMedBenefitFormModel) => {
			if(_plan.paymentTypeValue === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT) {
				return _plan.paymentTypeFormGroup?.companyPlanId === formValue.paymentTypeFormGroup.companyPlanId;
			}
			return _plan.paymentTypeFormGroup?.planId === formValue.paymentTypeFormGroup.planId && _plan.paymentTypeValue !== PaymentTypeEnum.SELF_PAY;
		}

		if (!isEditMode) {
			if(this.locallyAddedBenefits.find(_plan => duplicationCheck(_plan, formValue))) {
				this.utilityService.showSnackBarCloseLabel(
					this.translocoService.translate("duplicate_plan_alert", {}, "registration"),
					"alert",
					"info"
				);
				this.resetForm();
				return;
			}
		} else {
			if(this.locallyAddedBenefits.find((_plan, _index) => duplicationCheck(_plan, formValue) && _index != this.editIndex)) {
				this.utilityService.showSnackBarCloseLabel(
					this.translocoService.translate("duplicate_plan_alert", {}, "registration"),
					"alert",
					"info"
				);
				this.resetForm();
				return;
			}
		}

		formValue.images = formValue.document
			? formValue.document.map(doc => SwiperItemViewModel.mapFromHttpModel(doc))
			: [];
		formValue.paymentTypeExpireMessage = isBeforeDay(
			getCurrentDateTime(),
			formValue.paymentTypeFormGroup.validityEndDate as string
		)
			? `${formValue.paymentTypeValue} policy cover duration exceeds`
			: "";
		formValue.isActive = true;
		if (this.isGovermentSelected) {
			formValue.paymentTypeFormGroup.payerTypeLink = this.payerTypeLink;
		}
		if (isEditMode) {
			this.locallyAddedBenefits = this.locallyAddedBenefits.map((benefit, index) =>
				index === this.editIndex ? formValue : benefit
			);
		} else {
			this.locallyAddedBenefits = this.locallyAddedBenefits.concat([formValue]);
		}
		this.resetForm();
	}

	resetForm() {
		this.editIndex = -1;
		this.patientMedicalBenefitFormGroup.reset();
		this.setPaymentTypeFormGroup();
		if (this.isEditAllowed && this.isCreateVisitTab) this.patientMedicalBenefitFormGroup.enable();
		this.imageReset = !this.imageReset;
	}

	editClickHandler(data: { index: number | null; data: any }) {
		this.editIndex = data.index as number;
		const formData = data.data as PatientMedBenefitFormModel;
		this.patientMedicalBenefitFormGroup.controls.paymentTypeValue.patchValue(formData.paymentTypeValue);
		this.patientMedicalBenefitFormGroup.controls.addedDocument.patchValue([]);
		this.setPaymentTypeFormGroup();
		this.patientMedicalBenefitFormGroup.patchValue({
			...data.data,
			selfPaymentModes: []
		});
		this.imageEdit = !this.imageEdit;
	}

	selectionChangeHandler(data: { index: number | null; isChecked: any }) {
		this.locallyAddedBenefits[data.index as number].isSelectedForVisit = data.isChecked;
		const currentPatientPlan = this.locallyAddedBenefits[data.index as number];
		const currentVisitPlanIndex = this.locallyAddedVisitBenefits.findIndex(_v => _v.parentPpmIdUlid === currentPatientPlan.idUlid);

		if(currentVisitPlanIndex > -1) {
			this.locallyAddedVisitBenefits[currentVisitPlanIndex].isSelectedForVisit = data.isChecked;
			this.locallyAddedVisitBenefits[currentVisitPlanIndex].parentPpmIdUlid = currentPatientPlan.idUlid;
		} else if(data.isChecked) {
			this.locallyAddedVisitBenefits.push({
				...currentPatientPlan,
				isSelectedForVisit: true,
				parentPpmIdUlid: currentPatientPlan.idUlid,
				idUlid: null
			} as any);
		}

		this.priorityChangeHandler(this.locallyAddedBenefits);
	}

	priorityChangeHandler(event: PatientMedBenefitFormModel[]) {
		const priorityPlanList = event.map((_plan, _index) => ({ ..._plan, priority: _index }));

		this.locallyAddedVisitBenefits = (this.locallyAddedVisitBenefits ?? []).map(_x => {
			let patientLevelItem = priorityPlanList.find(_b =>
				_b.parentPpmIdUlid === _x.idUlid ||
				_b.paymentTypeFormGroup?.planId === _x.paymentTypeFormGroup?.planId
			);

			if(_x.paymentTypeValue === PaymentTypeEnum.SELF_PAY) {
				patientLevelItem = priorityPlanList.find(_b => _b.paymentTypeValue === PaymentTypeEnum.SELF_PAY);
			}

			if(!patientLevelItem) {
				return _x;
			} else {
				return {
					..._x,
					priority: patientLevelItem.priority,
				};
			}
		}).sort((a: any, b: any) => a.priority - b.priority);
	}

	deleteClickHandler(index: number) {
		if (this.locallyAddedBenefits[index].idUlid) {
			this.locallyAddedBenefits[index].isActive = false;
			this.locallyDeletedBenefits.push(this.locallyAddedBenefits[index]);
		}
		this.locallyAddedBenefits.splice(index, 1);
		this.locallyAddedBenefits = JSON.parse(JSON.stringify(this.locallyAddedBenefits));
		this.editIndex = -1;
		this.resetForm();
	}

	onCCCompanyChanged(selectedCompany: Array<AutoCompleteOption<any>> | AutoCompleteOption<any> | any) {
		this.companyContractFormGroup.controls.companyId.patchValue(selectedCompany?.data?.company_id);
		if (selectedCompany && !Array.isArray(selectedCompany)) {
			this.companyContractFormGroup.controls.companyName.patchValue(selectedCompany.value as string);
		}
		this.resetCCPlanFlag();
		this.corpPlanList(selectedCompany?.data?.company_id);
		// this.corpplanName.loadDataFromServerV2();
	}

	onCCCompanyPlanChanged(selectedCompanyPlan: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (selectedCompanyPlan && !Array.isArray(selectedCompanyPlan)) {
			this.corpCompanyList.forEach(item => {
				this.corpStartDate = item.start_date;
				this.corpEndDate = item.end_date;
				const formattedStartDate = parseDate(this.corpStartDate, "DD-MM-YYYY", "YYYY-MM-DD");
				const formattedEndDate = parseDate(this.corpEndDate, "DD-MM-YYYY", "YYYY-MM-DD");
				this.companyContractFormGroup.controls.validityStartDate.patchValue(this.corpStartDate ? formattedStartDate : this.currentDate);
				this.companyContractFormGroup.controls.validityEndDate.patchValue(formattedEndDate);
			});
			this.companyContractFormGroup.controls.companyPlanName.patchValue(selectedCompanyPlan.value as string);
		}
	}

	onBillingCodeChange(selectedBillingCode: Array<AutoCompleteOption<any>> | AutoCompleteOption<any> | any) {
		// if (selectedBillingCode && !Array.isArray(selectedBillingCode)) {
		this.billingCodeControl.patchValue(selectedBillingCode.id as number);
		// }
	}

	onInsCompanyChanged(selectedInsCompany: Array<AutoCompleteOption<any>> | AutoCompleteOption<any> | any) {
		this.insuranceFormGroup.controls.insuranceCompanyId.patchValue(selectedInsCompany?.data?.company_id);
		if (selectedInsCompany && !Array.isArray(selectedInsCompany)) {
			this.insuranceFormGroup.controls.insuranceCompanyName.patchValue(selectedInsCompany.value as string);
		}
		this.insurncePlanList(selectedInsCompany?.data?.company_id);
		this.resetInsContractFlag();
	}

	onGovtNameChanged(selectedGovtCompany: Array<AutoCompleteOption<any>> | AutoCompleteOption<any> | any) {
		this.govermentContractFormGroup.controls.governmentId.patchValue(selectedGovtCompany?.data?.goverment_id);

		if (selectedGovtCompany && !Array.isArray(selectedGovtCompany)) {
			this.govermentContractFormGroup.controls.governmentName.patchValue(selectedGovtCompany.value as string);
		}
		this.govtPlanList(selectedGovtCompany?.data?.goverment_id);
		this.resetGovtContractFlag();
	}

	onGovtPlanChanged(selectedGovtPlan: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (selectedGovtPlan && !Array.isArray(selectedGovtPlan)) {
			this.govermentNameList.forEach(item => {
				if (item.id == selectedGovtPlan.id) {
					console.log(item.id);
					this.payerTypeLink = item.payer_type_link;
				}
			});
			this.govermentContractFormGroup.controls.planName.patchValue(selectedGovtPlan.value as string);
		}
	}

	// onInsContractChanged(selectedInsContract: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
	// 	if (selectedInsContract && !Array.isArray(selectedInsContract)) {
	// 		this.insuranceFormGroup.controls.contractName.patchValue(selectedInsContract.value as string);
	// 	}
	// 	this.resetInsPlanFlag();
	// }

	onInsPlanChanged(selectedInsPlan: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		if (selectedInsPlan && !Array.isArray(selectedInsPlan)) {
			this.insuranceList.forEach(item => {
				this.insStartDate = item.start_date;
				this.insEndDate = item.end_date;
				const formattedStartDate = parseDate(this.insStartDate, "DD-MM-YYYY", "YYYY-MM-DD");
				const formattedEndDate = parseDate(this.insEndDate, "DD-MM-YYYY", "YYYY-MM-DD");
				this.insuranceFormGroup.controls.validityStartDate.patchValue(this.insStartDate ? formattedStartDate : this.currentDate);
				this.insuranceFormGroup.controls.validityEndDate.patchValue(formattedEndDate);
			});
			this.insuranceFormGroup.controls.planName.patchValue(selectedInsPlan.value as string);
		}
	}

	private resetInsContractFlag() {
		this.insContractResetFlag = !this.insContractResetFlag;
		this.resetInsPlanFlag();
	}

	private resetGovtContractFlag() {
		this.govtContractResetFlag = !this.govtContractResetFlag;
		this.resetGovtPlanFlag();
	}

	private resetCCPlanFlag() {
		this.ccPlanResetFlag = !this.ccPlanResetFlag;
	}

	private resetInsPlanFlag() {
		this.insPlanResetFlag = !this.insPlanResetFlag;
	}

	private resetGovtPlanFlag() {
		this.govtPlanResetFlag = !this.govtPlanResetFlag;
	}

	fileRemoved(imageId: string) {
		removeFile(
			imageId,
			this.patientMedicalBenefitFormGroup.controls.deletedDocument,
			this.patientMedicalBenefitFormGroup.controls.document,
			this.patientMedicalBenefitFormGroup.controls.addedDocument
		);
	}

	fileProcessed(data: { serverId: string; data: any }) {
		addFile(data.serverId, this.patientMedicalBenefitFormGroup.controls.addedDocument);
	}

	patientMedicalBenefitFormValue: validatorFnType<FormGroup<PatientMedBenefitInsuranceForm>> = () => ({
		group: this.insuranceFormGroup,
		fields: ["contractId", "planId", "validityStartDate", "validityEndDate", "insuranceCompanyId"]
	});

	patientMedicalContractFormValue: validatorFnType<FormGroup<PatientMedBenefitCompanyContractForm>> = () => ({
		group: this.companyContractFormGroup,
		fields: ["validityEndDate", "validityStartDate", "companyPlanName", "companyName", "companyPlanId", "companyId"]
	});

	verifyPatientPayment() {
		const paymentDetails = [...this.locallyAddedBenefits.filter(item => item.isSelectedForVisit && item.idUlid)];
		const payload: { paymentData: PaymentTypePayload[] } = {
			paymentData: paymentDetails.map((item, index) => PaymentTypePayload.mapForPayload(item, index, true, false))
		};
		return this.paymentTypeWrapperService.verifyPayment(payload).pipe(
			this.pickFirstOrUntil(),
			tap(response => {
				if (!response?.length) return;
				response.forEach(item => {
					const paymentTypeIndex = this.locallyAddedBenefits.findIndex(ele => ele.idUlid === item.parentPpmIdUlid);
					if (paymentTypeIndex > -1) {
						this.locallyAddedBenefits[paymentTypeIndex].paymentTypeExpireMessage = item.message;
						this.locallyAddedBenefits[paymentTypeIndex].isSelectedForVisit = false;
					}
				});
			})
		);
	}

	getPayload() {
		this.mapSelfPayModeDataToLocalData();
		return [...this.locallyAddedBenefits, ...this.locallyDeletedBenefits];
	}

	mapSelfPayModeDataToLocalData() {
		const paymentModesData = this.medicalBenefitCardComponent.displayedFormData.find(
			(item: any) => item.paymentTypeValue === PaymentTypeEnum.SELF_PAY
		)?.selfPaymentModes;
		if (paymentModesData) {
			this.locallyAddedBenefits.forEach(item => {
				if (item.paymentTypeValue === PaymentTypeEnum.SELF_PAY) {
					const updatedData = paymentModesData.reduce((acc: any, curr: any) => {
						if (
							curr.paymentModeValue !== PaymentModeEnum.CREDIT_CARD ||
							(curr.paymentModeValue === PaymentModeEnum.CREDIT_CARD && !!curr?.cardDetail?.cardNumber)
						) {
							acc.push({ ...curr, isDefault: !!curr.isDefault });
						}
						return acc;
					}, [] as SelfPayPaymentModeFormModel[]);
					item.selfPaymentModes = updatedData;
				} else {
					item.selfPaymentModes = undefined;
				}
			});
		}
	}
}
