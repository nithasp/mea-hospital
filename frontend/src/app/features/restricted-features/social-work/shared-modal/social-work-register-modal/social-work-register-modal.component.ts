import { finalize, tap } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DIALOG_WIDTH, MODAL_WIDTH_LG, MODAL_WIDTH_SM } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { RequisitionTypeEnum } from "@shared/enums/requisition.enum";
import { formatLocalDate, formatToThaiDate } from "@shared/functions/date.functions";
import { numberToCurrency } from "@shared/functions/utility.functions";
import { IDateRange } from "@shared/models/interfaces/base/IBase";
import { ICustomFilters } from "@shared/models/interfaces/base/IFilters";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { IPaginationFilters } from "../../../patient-referral/core/interfaces/IFilters";
import { EmployeeForm } from "../../../patient-referral/core/models/forms/employee.form";
import { PatientForm } from "../../../patient-referral/core/models/forms/patient.form";
import { EmployeeViewModel } from "../../../patient-referral/core/models/views/employee.view";
import { PatientViewModel } from "../../../patient-referral/core/models/views/patient.view";
import { PatientSearchViewModel } from "../../../patient-referral/core/models/views/patient-search.view";
import { ReferralByPatientViewModel } from "../../../patient-referral/core/models/views/referral-by-patient.view";
import { PatientReferralWrapperService } from "../../../patient-referral/core/services/wrapper/patient-referral-wrapper.service";
import { ReferralSubFormModalComponent } from "../../../patient-referral/referral-list/referral-sub-form-modal/referral-sub-form-modal.component";
import { RequisitionRecordFormModalComponent } from "../../../requisition/modals/requisition-record-form-modal/requisition-record-form-modal.component";
import { IHospitalFilters } from "../../../setting/core/interfaces/base/IFilters";
import { DeviceViewModel } from "../../../setting/core/models/views/device.view";
import { DiseaseViewModel } from "../../../setting/core/models/views/disease.view";
import { HospitalWrapperService } from "../../../setting/core/services/wrapper/hospital-wrapper.service";
import { TabEnum } from "../../core/enums/social-work.enum";
import { AssessmentDisabilityForm } from "../../core/models/forms/assessment-disability.form";
import { SocialWorkRegisterForm, SocialWorkRegisterFormModel } from "../../core/models/forms/social-work-register.form";
import { SocialWorkRegisterPayload } from "../../core/models/payloads/social-work-register.payload";
import { CapabilityViewModel } from "../../core/models/views/capability.view";
import { ExpenseViewModel } from "../../core/models/views/expense.view";
import { SocialWorkConsultingViewModel } from "../../core/models/views/socialWorkConsulting.view";
import { SuggestionViewModel } from "../../core/models/views/suggestion.view";
import { SocialWorkConsultingWrapperService } from "../../core/services/wrapper/social-work-consulting-wrapper.service";
import { SocialWorkWrapperService } from "../../core/services/wrapper/social-work-wrapper.service";
import { AccidentReferralFormModalComponent } from "../accident-referral-form-modal/accident-referral-form-modal.component";
import { CapabilityFormModalComponent } from "../capability-form-modal/capability-form-modal.component";
import { ConsultingFormModalComponent } from "../consulting-form-modal/consulting-form-modal.component";
import { RecordOfExpenseModalComponent } from "../record-of-expense-modal/record-of-expense-modal.component";
import { MedicalServiceViewModel } from "../../core/models/views/medical-service.view";

@Component({
	selector: "app-social-work-register-modal",
	templateUrl: "./social-work-register-modal.component.html",
	styleUrls: ["./social-work-register-modal.component.scss"]
})
export class SocialWorkRegisterModalComponent extends BaseComponent implements OnInit {
	isLoading = true;
	isSubmitting = false;
	companyDetails: CompanyViewModel | null = null;

	masterDataEnum = MasterDataEnum;
	formGroupEmp: FormGroup<EmployeeForm>;
	formGroupPatient: FormGroup<PatientForm>;
	formGroupRegister: FormGroup<SocialWorkRegisterForm>;
	formGroupAssessment: FormGroup<AssessmentDisabilityForm>;
	modalSearchType = "";
	isEditMode = this.data.isEditMode;
	isViewMode = this.data.isViewMode;
	socialId = this.data.socialId;
	referralId = this.data.referralId;
	consultingId = this.data.consultingId;
	patientCode = this.data.patientCode;
	dataPatientSearch = this.data.dataPatientSearch;
	searchHospitalOption = this.data.searchHospitalOption;
	isPersonnelInside = this.data.isPersonnelInside;
	isEmployee = this.data.isEmployee;

	dataReferralListByPatient: any = [];
	consultingListByPatient: any = [];
	consultingListBySocialId: any = [];
	statusEnum = StatusEnum;
	tabEnum = TabEnum;
	dataMedicalService: ExpenseViewModel[] = [];
	dataCapability: CapabilityViewModel[] = [];
	dataSuggestion: SuggestionViewModel[] = [];
	pageConfigHospital: IHospitalFilters = {
		group_by_hospital_enabled: "1"
	};

	dataPatientAndEmployee: PatientSearchViewModel = {
		employee: {
			address: "",
			age: "",
			birthday: "",
			branch: "",
			citizen_id: "",
			code: "",
			department: "",
			discipline: "",
			division: "",
      division_id: 0,
			divisionId: 0,
			ethnicity: "",
			id: 0,
			identification_number: "",
			marital_status: "",
			mobile: "",
			name: "",
			nationality: "",
			position: "",
			religion: "",
			section: "",
			sex: "",
			work_period: "",
			working_status: "",
			employee_id: 0,
			employee_code: ""
		},
		patient: {
			address: "",
			age: "",
			citizen_id: "",

			passport_number: "",
			division_id: "",
			division: "",

			code: "",
			forwarding_person: 0,
			id: 0,
			mobile: "",
			name: "",
			position: "",
			relationships: 0,
			relationships_text: "",
			sex: "",
			working_status: "",
			date_die: "",
			relationshipName: "",
			status_die: 0
		}
	};

	dataEmployee: EmployeeViewModel = {
		address: "",
		age: "",
		birthday: "",
		branch: "",
		citizen_id: "",
		department: "",
		discipline: "",
		division: "",
    division_id: 0,
		divisionId: 0,
		employee_id: 0,
		employee_code: "",
		ethnicity: "",
		identification_number: "",
		marital_status: "",
		mobile: "",
		name: "",
		nationality: "",
		position: "",
		religion: "",
		section: "",
		sex: "",
		work_period: "",
		working_status: "",
		code: "",
		id: 0
	};

	isInternalPatient: boolean | undefined = undefined;

	dataPatient: PatientViewModel = {
		address: "",
		age: "",
		citizen_id: "",
		code: "",
		forwarding_person: 0,
		id: 0,
		mobile: "",
		name: "",
		position: "",
		relationships: 0,
		relationships_text: "",
		sex: "",
		working_status: "",
		date_die: "",
		relationshipName: "",
		status_die: 0,

		passport_number: "",
		division_id: "",
		division: ""
	};

	mockInfringeDataForTab1 = [
		{
			value: true,
			label: "ละเมิด"
		},
		{
			value: false,
			label: "ไม่ละเมิด"
		}
	];

	mockTableDataForTab2 = [
		{
			id: 1,
			admitted_date: "08/08/2023",
			discharged_date: "08/08/2023",
			total_date: "1",
			hospital_name: "โรงพยาบาลศิริราชปิยการุณ",
			detail: "ค่ารักษาพยาบาลฉุกเฉิน",
			amount: "1,000",
			future_amount: "1,000",
			actions: { view: true, update: true }
		},
		{
			id: 2,
			admitted_date: "09/08/2023",
			discharged_date: "09/08/2023",
			total_date: "1",
			hospital_name: "โรงพยาบาลศิริราชปิยการุณ",
			detail: "ค่ารักษาพยาบาลฉุกเฉิน",
			amount: "2,000",
			future_amount: "2,000",
			actions: { view: true, update: true }
		},
		{
			id: 3,
			admitted_date: "10/08/2023",
			discharged_date: "10/08/2023",
			total_date: "1",
			hospital_name: "โรงพยาบาลศิริราชปิยการุณ",
			detail: "ค่ารักษาพยาบาลฉุกเฉิน",
			amount: "3,000",
			future_amount: "3,000",
			actions: { view: true, update: true }
		}
	];

	mockImpairmentDataForTab3 = [
		{
			value: true,
			label: "ไม่มีการสูญเสียสมรรถภาพ"
		},
		{
			value: false,
			label: "มีการสูญเสียสมรรถภาพของร่างกาย"
		}
	];

	organsList: string[] = [];

	tabActive: TabEnum | undefined = undefined;

	currentPatientCode: string;
	initPageFilter = { page: 0, per_page: 5 };
	pageIndexReferral: number = this.initPageFilter.page;
	pageSizeReferral: number = this.initPageFilter.per_page;
	lengthReferral: number = 0;

	pageIndexConsultingList: number = this.initPageFilter.page;
	pageSizeConsultingList: number = this.initPageFilter.per_page;
	lengthConsultingList: number = 0;

	currentSocialId: string;
	pageIndexMedicalService: number = this.initPageFilter.page;
	pageSizeMedicalService: number = this.initPageFilter.per_page;
	lengthMedicalService: number = 0;
	pageIndexCapability: number = this.initPageFilter.page;
	pageSizeCapability: number = this.initPageFilter.per_page;
	lengthCapability: number = 0;
	pageIndexSocialSuggestion: number = this.initPageFilter.page;
	pageSizeSocialSuggestion: number = this.initPageFilter.per_page;
	lengthSocialSuggestion: number = 0;

	requisitionTypeEnum = RequisitionTypeEnum;
	diseaseOption = this.data.diseaseOption;
	devicesOption = this.data.devicesOption;
	isFromReferralModule = this.data.isFromReferralModule;

	numberToCurrency = numberToCurrency;
	formatToThaiDate = formatToThaiDate;

	constructor(
		private fb: FormBuilder,
		private patientReferralWrapperService: PatientReferralWrapperService,
		private socialWorkConsultingWrapperService: SocialWorkConsultingWrapperService,
		private socialWorkWrapperService: SocialWorkWrapperService,
		private utilityService: UtilityService,
		private matDialogRefRegister: MatDialogRef<SocialWorkRegisterModalComponent>,
		private translocoService: TranslocoService,
		private hospitalWrapperService: HospitalWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			isViewMode: boolean;
			socialId?: string;
			referralId?: string;
			consultingId?: string;
			subMenuFor: "register" | "accident-referral" | "consulting";
			patientCode?: string;
			dataPatientSearch: PatientSearchViewModel;
			searchHospitalOption: any;
			isPersonnelInside: boolean | null;
			isEmployee?: boolean;
			diseaseOption?: DiseaseViewModel[];
			devicesOption?: DeviceViewModel[];
			isFromReferralModule?: boolean;
		},
		// new add
		private matDialog: MatDialog
	) {
		super();
	}
	get isRegister() {
		return this.data.subMenuFor === "register";
	}

	get isAccidentReferral() {
		return this.data.subMenuFor === "accident-referral";
	}

	get isConsulting() {
		return this.data.subMenuFor === "consulting";
	}

	ngOnInit() {
		this.initializeForm();
		this.checkMenuActive();
		this.getHospitalList();
		if (this.dataPatientSearch) {
			if (this.isAccidentReferral)
				this.getReferralListByPatient(this.dataPatientSearch.patient.code, this.initPageFilter);
			if (this.isConsulting) this.getConsultingListByPatient(this.dataPatientSearch.patient.code, this.initPageFilter);
		}
		if (this.isEditMode) this.loadDetail();
	}

	initializeForm() {
		this.formGroupEmp = this.fb.group<EmployeeForm>(new EmployeeForm());
		this.formGroupPatient = this.fb.group<PatientForm>(new PatientForm());
		this.formGroupRegister = this.fb.group<SocialWorkRegisterForm>(new SocialWorkRegisterForm());
		this.formGroupAssessment = this.fb.group<AssessmentDisabilityForm>(new AssessmentDisabilityForm());
		if (this.dataPatientSearch) {
			this.formGroupEmp.patchValue(this.dataPatientSearch.employee);
			this.formGroupPatient.patchValue(this.dataPatientSearch.patient);
			this.dataPatientAndEmployee = this.dataPatientSearch;
			this.dataEmployee = this.dataPatientSearch.employee;
			this.dataPatient = this.dataPatientSearch.patient;
		}

		this.formGroupPatient.get("name")?.valueChanges.subscribe(value => {
			if (!!value) {
				if (this.dataPatient.code) this.isInternalPatient = true;
				else this.isInternalPatient = false;
			} else {
				if (this.isInternalPatient !== undefined) this.isInternalPatient = undefined;
			}
		});

		this.formGroupRegister.controls.infringe.valueChanges.subscribe(value => {
			if (!value) {
				this.formGroupRegister.controls.social_infringe_number.patchValue("");
			}
		});

		this.formGroupRegister.controls.accident_type.valueChanges.subscribe(value => {
			if (this.formGroupRegister.controls.infringe.value === true && value !== 1) {
				this.formGroupRegister.controls.social_infringe_number.patchValue("");
			}
		});
	}

	renderHospitalName(hospitalId: number) {
		const findHospital = this.searchHospitalOption.find((e: any) => e.id === hospitalId);
		if (findHospital) {
			return findHospital.title;
		}
		return "";
	}

	calculateDateDiff(date1: any, date2: any) {
		var date1: any = new Date(date1);
		var date2: any = new Date(date2);
		var diffDays: any = Math.floor((date2 - date1) / (1000 * 60 * 60 * 24));

		return diffDays + 1;
	}

	calculateRegisterDateDiff() {
		const admitted_date = this.formGroupRegister.controls.admitted_date.value;
		const discharged_date = this.formGroupRegister.controls.discharged_date.value;

		if (admitted_date && discharged_date) {
			var date1: any = new Date(admitted_date);
			var date2: any = new Date(discharged_date);
			var diffDays: any = Math.floor((date2 - date1) / (1000 * 60 * 60 * 24));

			// return diffDays;
			this.formGroupRegister.controls.amount_date.patchValue(diffDays + 1);
		} else this.formGroupRegister.controls.amount_date.patchValue(null);
	}
	resetDateDiff() {
		this.formGroupRegister.controls.amount_date.patchValue(null);
	}

	loadDetail() {
		if (this.isRegister && this.socialId) this.getRegisterDetail(this.socialId);

		if (this.isAccidentReferral && this.referralId) this.getReferralDetail(this.referralId);

		if (this.isConsulting && this.consultingId) this.getConsultingDetail(this.consultingId);
	}

	getRegisterDetail(socialId: string) {
		// TODO logic load Register Detail here
		this.socialWorkWrapperService
			.getSocialWorkRegisterDetail(socialId)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.formGroupEmp = this.fb.group<EmployeeForm>(new EmployeeForm());
					this.formGroupPatient = this.fb.group<PatientForm>(new PatientForm());
					this.formGroupRegister = this.fb.group<SocialWorkRegisterForm>(new SocialWorkRegisterForm());
					this.formGroupAssessment = this.fb.group<AssessmentDisabilityForm>(new AssessmentDisabilityForm());
					this.formGroupEmp.patchValue(response.employee);
					this.formGroupPatient.patchValue(response.patient);
					this.formGroupPatient.controls.sex.patchValue(response.patient.sex ? response.patient.sex : null);
					this.formGroupRegister.patchValue(response as any);
					this.formGroupAssessment.patchValue(response as any);
					if (response.begin_date_treatment && response.end_date_treatment) {
						this.formGroupAssessment.controls.dateRange.patchValue({
							begin: formatLocalDate(response.begin_date_treatment),
							end: formatLocalDate(response.end_date_treatment)
						});
					}

					this.formGroupRegister.controls.accident_type.patchValue(response.accident_type.id);
					if (response.admitted_date && response.discharged_date) {
						this.formGroupRegister.controls.dateRange.patchValue({
							begin: formatLocalDate(response.admitted_date),
							end: formatLocalDate(response.discharged_date)
						});
						this.formGroupRegister.controls.amount_date.patchValue(
							this.calculateDateDiff(response.admitted_date, response.discharged_date)
						);
					}

					this.formGroupRegister.controls.amount_date.disable();
					this.formGroupRegister.controls.accident_type_name.patchValue(response.accident_type.name);

					this.formGroupRegister.controls.infringe.valueChanges.subscribe(value => {
						if (!value) {
							this.formGroupRegister.controls.social_infringe_number.patchValue("");
						}
					});

					this.formGroupRegister.controls.accident_type.valueChanges.subscribe(value => {
						if (this.formGroupRegister.controls.infringe.value === true && value !== 1) {
							this.formGroupRegister.controls.social_infringe_number.patchValue("");
						}
					});

					if (Object.keys(response.hospital).length !== 0) {
						this.formGroupRegister.controls.hospital_id.patchValue(response.hospital.id);
						if (response.hospital.code && response.hospital.name) {
							this.formGroupRegister.controls.hospital_name.patchValue(
								response.hospital.code + " - " + response.hospital.name
							);
						}
					}
					this.formGroupRegister.controls.hospital_name.disable();
					this.dataPatientAndEmployee = {
						employee: response.employee,
						patient: response.patient
					};
					this.isPersonnelInside = response.patient.code !== "";
					// TODO: SCW13 recheck key organs to map after BE update API
					if (response.loss_limbs && response.loss_limbs.length > 0) {
						this.organsList = response.loss_limbs.map(item => item.detail);
					} // TODO: update to get list

					this.getMedicalServiceList(socialId, this.initPageFilter);
					this.getCapabilityList(socialId, this.initPageFilter);
					this.getSocialSuggestionList(socialId, this.initPageFilter);
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	getMedicalServiceList(socialId: string, filter: IPaginationFilters) {
		const filters: ICustomFilters = {
			page: filter.page ? filter.page + 1 : 1,
			per_page: filter.per_page
		};
		this.socialWorkWrapperService
			.getMedicalServiceList(socialId, filters)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.dataMedicalService = response.items.map((e: any) => ({
						...e,
						hospital_id: e.hospital.id
					}));
					this.currentSocialId = socialId;
					this.pageIndexMedicalService = response.page - 1;
					this.lengthMedicalService = response.total_record ? response.total_record : 0;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChangeMedicalService(event?: PageEvent) {
		if (event && this.currentSocialId) {
			this.getMedicalServiceList(this.currentSocialId, {
				page: event.pageIndex,
				per_page: event.pageSize
			});
		}
	}

	getCapabilityList(socialId: string, filter: IPaginationFilters) {
		const filters: ICustomFilters = {
			page: filter.page ? filter.page + 1 : 1,
			per_page: filter.per_page
		};
		this.socialWorkWrapperService
			.getCapabilityList(socialId, filters)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.dataCapability = response.items;
					this.currentSocialId = socialId;
					this.pageIndexCapability = response.page - 1;
					this.lengthCapability = response.total_record ? response.total_record : 0;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChangeCapability(event?: PageEvent) {
		if (event && this.currentSocialId) {
			this.getCapabilityList(this.currentSocialId, {
				page: event.pageIndex,
				per_page: event.pageSize
			});
		}
	}

	getSocialSuggestionList(socialId: string, filter: IPaginationFilters) {
		const filters: ICustomFilters = {
			page: filter.page ? filter.page + 1 : 1,
			per_page: filter.per_page
		};
		this.socialWorkWrapperService
			.getSocialSuggestionList(socialId, filters)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.dataSuggestion = response.items.map((e: any) => ({
						...e,
						suggestion_type: e.suggestion_type.id
					}));
					this.currentSocialId = socialId;
					this.pageIndexSocialSuggestion = response.page - 1;
					this.lengthSocialSuggestion = response.total_record ? response.total_record : 0;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChangeSocialSuggestion(event?: PageEvent) {
		if (event && this.currentSocialId) {
			this.getSocialSuggestionList(this.currentSocialId, {
				page: event.pageIndex,
				per_page: event.pageSize
			});
		}
	}

	getReferralDetail(referralId: string) {
		this.patientReferralWrapperService
			.getReferralDetail(referralId)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.formGroupEmp.patchValue(response.employee);
					this.formGroupPatient.patchValue(response.patient);
					this.formGroupPatient.controls.sex.patchValue(response.patient.sex ? response.patient.sex : null);
					this.dataEmployee = response.employee;
					this.dataPatient = response.patient;
					this.dataPatientAndEmployee = response;
					if (response.patient.code) {
						this.getReferralListByPatient(response.patient.code, this.initPageFilter);
						this.isPersonnelInside = true;
					} else {
						this.dataReferralListByPatient = [ReferralByPatientViewModel.mapFromReferralViewModel(response)];
						this.isPersonnelInside = false;
					}
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}
	getConsultingDetail(consultingId: string) {
		// TODO logic load Consulting Detail here

		this.socialWorkConsultingWrapperService
			.viewConsulting(consultingId)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.formGroupEmp.patchValue(response.employee as any);
					this.formGroupPatient.patchValue(response.patient as any);
					this.formGroupPatient.controls.sex.patchValue(response.patient.sex ? response.patient.sex : null);
					this.isPersonnelInside = response.patient.code !== "";
					if (response.employee) this.dataEmployee = response.employee;
					// if (response.patient) this.dataPatient = response.patient;
					// if (response.employee?.id) this.dataEmployee.employee_id = response.employee?.id?.toString();
					if (response.patient?.id) this.dataPatient.id = response.patient?.id;

					if (response.patient?.code) {
						this.getConsultingListByPatient(response.patient.code, {
							page: this.pageIndexConsultingList,
							per_page: this.pageSizeConsultingList
						});
					} else if (response?.patient?.code) {
						this.getConsultingListByPatient(response?.patient?.code, {
							page: this.pageIndexConsultingList,
							per_page: this.pageSizeConsultingList
						});
					} else {
						this.consultingListByPatient = [response];
					}
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	checkMenuActive() {
		if (this.isRegister) this.tabActive = TabEnum.TAB1;
		if (this.isAccidentReferral) this.tabActive = TabEnum.TAB5;
		if (this.isConsulting) this.tabActive = TabEnum.TAB6;
	}
	onTabChange(tab: TabEnum) {
		if (tab !== this.tabActive) {
			this.tabActive = tab;

			if (tab === TabEnum.TAB4) {
				this.getTab4DataByPatient(this.dataPatient.code);
			}

			this.loadRelatedPatientData(this.dataPatient.code);
		}
	}

	loadRelatedPatientData(patientCode: string) {
		// NOTE: for SocialWork-Register menu
		if (this.isRegister) {
			switch (this.tabActive) {
				case TabEnum.TAB1:
					this.getTab1DataByPatient(patientCode);
					break;
				case TabEnum.TAB2:
					this.getTab2DataByPatient(patientCode);
					break;
				case TabEnum.TAB3:
					this.getTab3DataByPatient(patientCode);
					break;
				case TabEnum.TAB4:
					this.getTab4DataByPatient(patientCode);
					break;
			}
		}

		// NOTE: for SocialWork-Accident menu tab 5
		if (this.isAccidentReferral) {
			this.getReferralListByPatient(patientCode, this.initPageFilter);
		}

		// NOTE: for SocialWork-Consulting menu tab 6
		if (this.isConsulting) {
			if (patientCode) this.getConsultingListByPatient(patientCode, this.initPageFilter);
		}
	}
	getTab1DataByPatient(patientcode: string) {
		// TODO logic load relate tab 1 data here
	}
	getTab2DataByPatient(patientcode: string) {
		// TODO logic load relate tab 2 data here
	}
	getTab3DataByPatient(patientcode: string) {
		// TODO logic load relate tab 3 data here
	}
	getTab4DataByPatient(patientcode: string) {
		if (this.socialId) {
			this.unsubscribeSubscriptionList();
			this.subscriptionList = this.socialWorkWrapperService
				.getSocialWorkConsultingBySocialId(this.socialId)
				.pipe(this.pickFirstOrUntil())
				.pipe(
					tap({
						subscribe: () => (this.isLoading = true),
						finalize: () => (this.isLoading = false)
					})
				)
				.subscribe({
					next: response => {
						this.consultingListBySocialId = response.items;
					},
					error: err => {
						return this.utilityService.displayErrorSnackbar(err);
					}
				});
		}
	}
	getReferralListByPatient(patientCode: string, filter: IPaginationFilters) {
		const filters: ICustomFilters = {
			page: filter.page ? filter.page + 1 : 1,
			per_page: filter.per_page
		};
		if (!this.isFromReferralModule) {
			filters["referral_type"] = 3;
		}
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.patientReferralWrapperService
			.getReferralByPatient(patientCode, filters)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.dataReferralListByPatient = response.items;
					this.currentPatientCode = patientCode;
					this.pageIndexReferral = response.page - 1;
					this.lengthReferral = response.total;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChangeReferral(event?: PageEvent) {
		if (event && this.currentPatientCode) {
			this.getReferralListByPatient(this.currentPatientCode, {
				page: event.pageIndex,
				per_page: event.pageSize
			});
		}
	}

	getConsultingListByPatient(patientCode: string, filter: IPaginationFilters) {
		const filters: ICustomFilters = {
			page: filter.page ? filter.page + 1 : 1,
			per_page: filter.per_page,
			referral_type: 3
		};
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.socialWorkConsultingWrapperService
			.getSocialWorkConsultingByPatient(patientCode, filters)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.consultingListByPatient = response.items;
					this.currentPatientCode = patientCode;
					this.pageIndexConsultingList = response.page - 1;
					this.lengthConsultingList = response.total_record ? response.total_record : 0;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}
	pageChangeConsultingList(event?: PageEvent) {
		if (event && this.currentPatientCode) {
			this.getConsultingListByPatient(this.currentPatientCode, {
				page: event.pageIndex,
				per_page: event.pageSize
			});
		}
	}

	clearPatientData() {
		this.isInternalPatient = undefined;
		this.formGroupPatient.reset();
		this.clearRelatedPatientData();
	}
	clearRelatedPatientData() {
		// NOTE: for SocialWork-Register menu
		if (this.isRegister) {
			// TODO: update logic clear relate 4 tabs data in Register menu here
		}

		// NOTE: for SocialWork-Accident menu
		if (this.isAccidentReferral) {
			this.dataReferralListByPatient = [];
		}

		// NOTE: for SocialWork-Consulting menu
		if (this.isConsulting) {
			this.dataPatient = new PatientViewModel();
			this.consultingListByPatient = [];
		}
	}

	openRecordOfExpenseModal(
		isEditMode?: boolean,
		isViewMode?: boolean,
		modalData: ExpenseViewModel | null = null,
		index = 0
	) {
		const dialogRef = this.matDialog.open(RecordOfExpenseModalComponent, {
			width: MODAL_WIDTH_SM,
			autoFocus: false,
			data: {
				isEditModeRegister: this.isRegister && this.isEditMode,
				isEditModeExpense: isEditMode,
				isViewMode,
				searchHospitalOption: this.searchHospitalOption,
				socialId: this.socialId,
				modalData
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						if (!response.isEditModeRegister) {
							const cloneDataMedicalService = [...this.dataMedicalService];
							if (isEditMode) {
								cloneDataMedicalService[index] = { ...response.data };
							} else {
								cloneDataMedicalService.push({ ...response.data });
							}

							this.dataMedicalService = cloneDataMedicalService;
						} else {
							this.loadDetail();
						}
					}
				}
			});
	}

	openConfirmDeleteRecordOfExpenseDialog(rowData: MedicalServiceViewModel, index: number) {
		if (rowData.id) {
			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: DIALOG_WIDTH,
					data: {
						description: this.translocoService.selectTranslate("record_of_expense_delete_description", {}, "socialWork"),
						title: this.translocoService.selectTranslate("record_of_expense_delete_title", {}, "socialWork"),
						deleteActionCallback: () => this.socialWorkWrapperService.deleteMedicalService(`${rowData.id}`),
						successMsg: this.translocoService.translate("record_of_expense_delete_success", {}, "socialWork")
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: (response: boolean) => {
						if (response) {
							this.getMedicalServiceList(this.currentSocialId, {
								page: this.pageIndexCapability,
								per_page: this.pageSizeCapability
							});
						}
					}
				});
		} else {
			// NOTE if in create mode remove from list
			this.dataCapability.splice(index, 1);
		}
	}

	// TODO: get detail of Capability and open form
	openCapabilityModal(
		isEditMode?: boolean,
		isViewMode?: boolean,
		modalData: CapabilityViewModel | null = null,
		index = 0
	) {
		const dialogRef = this.matDialog.open(CapabilityFormModalComponent, {
			width: MODAL_WIDTH_SM,
			autoFocus: false,
			data: {
				isEditModeRegister: this.isRegister && this.isEditMode,
				isEditModeCapability: isEditMode,
				isViewMode,
				searchHospitalOption: this.searchHospitalOption,
				socialId: this.socialId,
				modalData
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						if (!response.isEditModeRegister) {
							const cloneDataCapability = [...this.dataCapability];
							if (isEditMode) {
								cloneDataCapability[index] = { ...response.data };
							} else {
								cloneDataCapability.push({ ...response.data });
							}

							this.dataCapability = cloneDataCapability;
						} else {
							this.loadDetail();
						}
					} else {
					}
				}
			});
	}
	openConfirmDeleteCapabilityDialog(rowData: CapabilityViewModel, index: number) {
		if (rowData.id) {
			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: DIALOG_WIDTH,
					data: {
						description: this.translocoService.selectTranslate(
							"Once deleted, the Capability will be Delete database. Are you sure you want to delete this Capability?",
							{},
							"shared"
						),
						title: this.translocoService.selectTranslate("Delete Capability", {}, "shared"),
						deleteActionCallback: () => this.deleteCapability(rowData.id),
						successMsg: this.translocoService.translate("Capability Delete successfully", {}, "shared")
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: (response: boolean) => {
						if (response) {
							this.getCapabilityList(this.currentSocialId, {
								page: this.pageIndexCapability,
								per_page: this.pageSizeCapability
							});
						}
					}
				});
		} else {
			// NOTE if in create mode remove from list
			this.dataCapability.splice(index, 1);
		}
	}
	deleteCapability(id: number) {
		return this.socialWorkWrapperService.deleteCapability(`${id}`);
	}
	openConsultingFormModal(
		isEditMode?: boolean,
		isViewMode?: boolean,
		modalData: SocialWorkConsultingViewModel | SuggestionViewModel | null = null,
		index = 0
	) {
		const dialogRef = this.matDialog.open(ConsultingFormModalComponent, {
			width: MODAL_WIDTH_SM,
			autoFocus: false,
			data: {
				isEditMode,
				isViewMode,
				isEditModeRegister: this.isRegister && this.isEditMode,
				id: modalData?.id,
				isRegister: this.isRegister,
				selectedConsulting: modalData,
				dataEmployee: this.isInternalPatient ? this.dataEmployee : this.formGroupEmp.value,
				dataPatient: this.isInternalPatient ? this.dataPatient : this.formGroupPatient.value,
				suggestionId: modalData?.id,
				socialRegisterId: this.socialId
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						if (this.isRegister) {
							if (response.isEditModeRegister) {
								this.loadDetail();
							} else {
								const cloneDataSuggestion = this.dataSuggestion.map((item: any) => ({ ...item }));
								if (isEditMode) {
									cloneDataSuggestion[index] = { ...response.data };
								} else {
									cloneDataSuggestion.push({ ...response.data });
								}

								this.dataSuggestion = cloneDataSuggestion;
							}
						} else {
							setTimeout(() => {
								// NOTE: reload related patient data in sub-form consulting list after 1 second
								if (isEditMode) {
									if (this.patientCode)
										this.getConsultingListByPatient(this.patientCode, {
											page: this.pageIndexConsultingList,
											per_page: this.pageSizeConsultingList
										});
									else this.consultingListByPatient = [response];
								} else {
									if (this.dataPatient.code)
										this.getConsultingListByPatient(this.dataPatient.code, {
											page: this.pageIndexConsultingList,
											per_page: this.pageSizeConsultingList
										});
									else this.consultingListByPatient = [response];
								}
							}, 1000);
						}
					}
				}
			});
	}
	openConfirmDeleteConsultingDialog(rowData: SuggestionViewModel, index: number) {
		if (rowData.id) {
			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: DIALOG_WIDTH,
					data: {
						description: this.translocoService.selectTranslate(
							"Once deleted, the Consulting will be Delete database. Are you sure you want to delete this Consulting?",
							{},
							"shared"
						),
						title: this.translocoService.selectTranslate("Delete Consulting", {}, "shared"),
						deleteActionCallback: () => this.deleteConsulting(rowData.id),
						successMsg: this.translocoService.translate("Consulting Delete successfully", {}, "shared")
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: (response: boolean) => {
						if (response) {
							this.getSocialSuggestionList(this.currentSocialId, {
								page: this.pageIndexSocialSuggestion,
								per_page: this.pageSizeSocialSuggestion
							});
						}
					}
				});
		} else {
			// NOTE if in create mode remove from list
			this.dataSuggestion.splice(index, 1);
		}
	}
	deleteConsulting(id: number) {
		return this.socialWorkWrapperService.deleteSuggestion(`${id}`);
	}

	openConfirmDeleteConsultingFromListDialog(rowData: SocialWorkConsultingViewModel, index: number) {
		if (rowData.id) {
			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: DIALOG_WIDTH,
					data: {
						description: this.translocoService.selectTranslate(
							"Once deleted, the Consulting will be Delete database. Are you sure you want to delete this Consulting?",
							{},
							"shared"
						),
						title: this.translocoService.selectTranslate("Delete Consulting", {}, "shared"),
						deleteActionCallback: () => this.deleteConsultingFromList(rowData.id),
						successMsg: this.translocoService.translate("Consulting Delete successfully", {}, "shared")
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: (response: boolean) => {
						if (response) {
							if (this.currentPatientCode) {
								this.getConsultingListByPatient(this.currentPatientCode, {
									page: this.pageIndexConsultingList,
									per_page: this.pageSizeConsultingList
								});
							} else {
								this.matDialogRefRegister.close(true);
							}
						}
					}
				});
		} else {
			// NOTE if in create mode remove from list
			this.consultingListByPatient.splice(index, 1);
		}
	}
	deleteConsultingFromList(id: number) {
		return this.socialWorkWrapperService.deleteSuggestion(`${id}`);
	}
	checkTypeOpenReferralFormModal(isEditMode?: boolean, isViewMode?: boolean, rowData?: ReferralByPatientViewModel) {
		// NOTE: check if "referralWork" | "kidneyDialysisWork" | "accidentWork" to open different modal type
		if (rowData?.referral_type === 1) {
			this.openReferralFormModal(!!isEditMode, !!isViewMode, "referralWork", rowData);
		} else if (rowData?.referral_type === 2) {
			this.openReferralFormModal(!!isEditMode, !!isViewMode, "kidneyDialysisWork", rowData);
		} else if (rowData?.referral_type === 3) {
			this.openAccidentReferralFormModal(isEditMode, isViewMode, rowData);
		} else {
			console.error("Not found referral_type >>>");
		}
	}
	openReferralFormModal(
		isEditMode: boolean,
		isViewMode: boolean,
		subFormType?: "referralWork" | "kidneyDialysisWork",
		rowData?: ReferralByPatientViewModel
	) {
		const dialogRef = this.matDialog.open(ReferralSubFormModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				isEditMode,
				isViewMode,
				subFormType: subFormType,
				dataPatientAndEmployee: this.dataPatientAndEmployee,
				referralId: rowData?.id
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const referralId = response?.id ? response.id : this.referralId;
					this.getReferralDetail(referralId as string);
				}
			});
	}
	openAccidentReferralFormModal(isEditMode?: boolean, isViewMode?: boolean, rowData?: ReferralByPatientViewModel) {
		if (!this.isPersonnelInside) {
			this.dataPatientAndEmployee.patient = this.formGroupPatient.getRawValue() as PatientViewModel;
		}

		const dialogRef = this.matDialog.open(AccidentReferralFormModalComponent, {
			width: MODAL_WIDTH_SM,
			autoFocus: false,
			data: {
				isEditMode,
				isViewMode,
				// id: this.id,
				id: "new",
				referralId: rowData?.id,
				dataPatientAndEmployee: this.dataPatientAndEmployee,
				isPersonnelInside: this.isPersonnelInside
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					// cancel status case
					if (response) {
						const referralId = response?.id ? response.id : this.referralId;
						this.getReferralDetail(referralId as string);
					}
				}
			});
	}
	openRequisitionModule(type: string, rowData: ReferralByPatientViewModel) {
		const dialogRef = this.matDialog.open(RequisitionRecordFormModalComponent, {
			width: MODAL_WIDTH_LG,
			autoFocus: false,
			data: {
				mode: "create",
				dataPatientSearch: this.dataPatientAndEmployee,
				searchHospitalOption: this.searchHospitalOption,
				requisitionType: type,
				diseaseOption: this.diseaseOption,
				devicesOption: this.devicesOption,
				requisitionId: 0, // zero for create case
				referralId: rowData.id,
				isEmployee: this.isEmployee,
				isInvoice: true
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					// console.log("openRequisitionModule response after close >>>", response);
					if (response) {
						// this.router.navigateByUrl("requisition/list");
						// this.matDialog.closeAll();
						this.getReferralListByPatient(this.dataPatientAndEmployee.patient.code, this.initPageFilter);
					}
				}
			});
	}
	openEditRequisitionModule(type: string, rowData: ReferralByPatientViewModel) {
		const dialogRef = this.matDialog.open(RequisitionRecordFormModalComponent, {
			width: MODAL_WIDTH_LG,
			autoFocus: false,
			data: {
				mode: "edit",
				dataPatientSearch: this.dataPatientAndEmployee,
				searchHospitalOption: this.searchHospitalOption,
				requisitionType: type,
				diseaseOption: this.diseaseOption,
				devicesOption: this.devicesOption,
				requisitionId: rowData.requisition_id ? rowData.requisition_id : 0,
				referralId: rowData.id,
				isEmployee: this.isEmployee,
				isInvoice: true
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					// console.log("openRequisitionModule response after close >>>", response);
					if (response) {
						// this.router.navigateByUrl("requisition/list");
						// this.matDialog.closeAll();
						this.getReferralListByPatient(this.dataPatientAndEmployee.patient.code, this.initPageFilter);
					}
				}
			});
	}
	openViewRequisitionModule(rowData: ReferralByPatientViewModel) {
		const dialogRef = this.matDialog.open(RequisitionRecordFormModalComponent, {
			width: MODAL_WIDTH_LG,
			autoFocus: false,
			data: {
				mode: "view",
				dataPatientSearch: this.dataPatientAndEmployee,
				searchHospitalOption: this.searchHospitalOption,
				requisitionType:
					rowData.requisition_type === 1
						? this.requisitionTypeEnum.OPD_IN_WORK
						: rowData.requisition_type === 2
						? this.requisitionTypeEnum.OPD_OUT_WORK
						: rowData.requisition_type === 3
						? this.requisitionTypeEnum.IPD
						: "",
				diseaseOption: this.diseaseOption,
				devicesOption: this.devicesOption,
				requisitionId: rowData.requisition_id, // zero for create case
				referralId: rowData.id,
				isEmployee: this.isEmployee,
				isInvoice: true
			}
		});
	}

	onDateRangeSelected(selectedRange: IDateRange) {
		if (selectedRange && selectedRange.begin && selectedRange.end) {
			const dateAmount = this.calculateDateDiff(selectedRange.begin, selectedRange.end);
			this.formGroupRegister.controls.amount_date.patchValue(dateAmount);
			this.formGroupRegister.controls.amount_date.disable();
		}
	}
	onHospitalChange($event: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		const hospitalData = $event as AutoCompleteOption<any>;
		this.formGroupRegister.controls.hospital_name.patchValue(this.renderHospitalName(hospitalData.id));
	}
	openPdfPreview(rowData: CapabilityViewModel, index: number) {
		console.log("openPdfPreview Capability rowData >>>", rowData.id);
		console.log("openPdfPreview Capability index >>>", index);
		if (rowData.id) {
			const id = rowData.id.toString();
			this.isLoading = true;
			this.socialWorkWrapperService
				.getCapabilityReportPdf(id)
				.pipe(
					this.pickUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.isLoading = false;

						const fileURL = URL.createObjectURL(response);
						window.open(fileURL, "_blank");
					},
					error: err => {
						console.error("An error occurred while fetching PDF:", err);
						this.isLoading = false;
					}
				});
		}
	}

	openReferralPdfPreview(rowData: ReferralByPatientViewModel, index: number) {
		if (rowData.id) {
			const id = rowData.id;
			this.isLoading = true;
			this.patientReferralWrapperService
				.getReportPdf(`${id}`)
				.pipe(
					this.pickUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
						this.isLoading = false;

						const fileURL = URL.createObjectURL(response);
						window.open(fileURL, "_blank");
					},
					error: err => {
						console.error("An error occurred while fetching PDF:", err);
						this.isLoading = false;
					}
				});
		}
	}

	onSubmit() {
		this.formGroupPatient.markAllAsTouched();
		this.formGroupRegister.markAllAsTouched();
		console.log("this.formGroupPatient.getRawValue() >>>", this.formGroupPatient.getRawValue());
		console.log("this.formGroupRegister.getRawValue() >>>", this.formGroupRegister.getRawValue());
		if (this.formGroupPatient.invalid || this.formGroupRegister.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
			return;
		}

		const payload = SocialWorkRegisterPayload.mapFromFormModel(
			this.formGroupRegister.getRawValue() as SocialWorkRegisterFormModel
		);
		// payload.mapFromAssessmentFormModel(this.formGroupAssessment.getRawValue() as AssessmentDisabilityFormModel);
		// payload.mapDateRange(this.formGroupRegister.controls.dateRange.value as IDateRange);

		if (this.isPersonnelInside) {
			payload.mapEmployeeAndPatient(this.dataPatientAndEmployee as PatientSearchViewModel);
		} else {
			payload.mapPatient(this.formGroupPatient.getRawValue() as PatientViewModel);
		}

		this.isSubmitting = true;
		if (this.isEditMode && this.isRegister && this.socialId) {
			// NOTE: mode EDIT
			this.socialWorkWrapperService
				.updateSocialWorkRegister(payload, this.socialId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel("Social work updated successfully");
						this.matDialogRefRegister.close(response);
					},
					error: err => {
						console.log("err==>", err);
						if (err.error.message) {
							return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
						}
						return this.utilityService.displayErrorSnackbar(err);
					}
				});
		} else {
			// NOTE: mode CREATE
			payload.mapMedicalService(this.dataMedicalService as ExpenseViewModel[]);
			payload.mapCapability(this.dataCapability as CapabilityViewModel[]);
			payload.mapSuggestion(this.dataSuggestion as any[]);
			this.socialWorkWrapperService
				.saveSocialWorkRegister(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel("Social work created successfully");
						this.matDialogRefRegister.close(response);
					},
					error: err => {
						console.log("err==>", err);
						if (err.error.code === 40002) {
							return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
						}
						return this.utilityService.displayErrorSnackbar(err);
					}
				});
		}
	}

	openConfirmCancelStatusReferralDialog(rowData: ReferralByPatientViewModel) {
		if (rowData.id) {
			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: DIALOG_WIDTH,
					data: {
						description: this.translocoService.selectTranslate(
							`ใบส่งตัวอุบัติเหตุเลขที่ ${rowData.forwarding_number} จะถูกยกเลิก ต้องการยกเลิกใบส่งตัวอุบัติเหตุนี้หรือไม่`,
							{},
							"shared"
						),
						confirmText: "Confirm",
						title: this.translocoService.selectTranslate("ยกเลิกใบส่งตัวอุบัติเหตุ", {}, "shared"),
						deleteActionCallback: () => this.cancelStatusReferral(rowData),
						successMsg: this.translocoService.translate("Accident Referral status update successfully", {}, "shared")
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						const patientCode = this.formGroupPatient.get("code")?.getRawValue();
						if (patientCode) this.getReferralListByPatient(patientCode, this.initPageFilter);
						else if (this.referralId) this.getReferralDetail(this.referralId);
					},
					error: err => {
						return this.utilityService.displayErrorSnackbar(err);
					}
				});
		}
	}
	cancelStatusReferral(rowData: ReferralByPatientViewModel) {
		return this.patientReferralWrapperService.cancelStatusReferral(rowData.id.toString());
	}

	openConfirmCancelStatusSocialWorkDialog() {
		if (this.isEditMode && this.socialId) {
			const socialId = this.socialId;
			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: DIALOG_WIDTH,
					data: {
						description: this.translocoService.selectTranslate(
							"Once void, the Social Work will be inactive. Are you sure you want to void this Social Work?",
							{},
							"shared"
						),
						confirmText: "Confirm",
						title: this.translocoService.selectTranslate("Void Social Work", {}, "shared"),
						deleteActionCallback: () => this.cancelStatusSocialWork(socialId),
						successMsg: this.translocoService.translate("Social Work status update successfully", {}, "shared")
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						console.log("after void Social Work response >>>", response);
						this.matDialogRefRegister.close(true);
					},
					error: err => {
						return this.utilityService.displayErrorSnackbar(err);
					}
				});
		}
	}
	cancelStatusSocialWork(socialId: string) {
		return this.socialWorkWrapperService.cancelStatusSocialWork(socialId);
	}

	addNewOrgans() {
		const newOrgan = this.formGroupAssessment.controls.organs.getRawValue();
		if (newOrgan) {
			this.organsList.push(newOrgan);
			this.formGroupAssessment.controls.organs.reset();
		} else {
			this.formGroupAssessment.controls.organs.setErrors({ required: true });
			this.formGroupAssessment.controls.organs.markAsTouched();
		}
	}
	removeNewOrgans(index: number) {
		if (index > -1) {
			this.organsList.splice(index, 1);
		}
	}

	private getHospitalList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.hospitalWrapperService
			.getAllHospital(this.pageConfigHospital)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.searchHospitalOption = response.items.map(data => ({
						...data,
						id: data.id,
						value: `${data.code} - ${data.title}${data.address ? ` - ${data.address}` : ""}`
					}));
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}