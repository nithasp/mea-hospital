import { finalize, tap } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DIALOG_WIDTH, MODAL_WIDTH_XS, TAB_LOAD_DELAY } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { RequisitionTabEnum, RequisitionTypeEnum } from "@shared/enums/requisition.enum";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { numberToCurrency } from "@shared/functions/utility.functions";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { EmployeeForm } from "../../../patient-referral/core/models/forms/employee.form";
import { PatientForm } from "../../../patient-referral/core/models/forms/patient.form";
import { EmployeeViewModel } from "../../../patient-referral/core/models/views/employee.view";
import { PatientViewModel } from "../../../patient-referral/core/models/views/patient.view";
import { PatientSearchViewModel } from "../../../patient-referral/core/models/views/patient-search.view";
import { IHospitalFilters } from "../../../setting/core/interfaces/base/IFilters";
import { DeviceViewModel } from "../../../setting/core/models/views/device.view";
import { DiseaseViewModel } from "../../../setting/core/models/views/disease.view";
import { TabEnum } from "../../../social-work/core/enums/social-work.enum";
import { IPaginationFilters } from "../../../social-work/core/interfaces/base/IFilters";
import { AssessmentDisabilityForm } from "../../../social-work/core/models/forms/assessment-disability.form";
import { SocialWorkRegisterForm } from "../../../social-work/core/models/forms/social-work-register.form";
import { ExpenseViewModel } from "../../../social-work/core/models/views/expense.view";
import { SuggestionViewModel } from "../../../social-work/core/models/views/suggestion.view";
import { SocialWorkRegisterModalComponent } from "../../../social-work/shared-modal/social-work-register-modal/social-work-register-modal.component";
import { IDevice } from "../../core/interfaces/http/IDevice";
import { IMedical } from "../../core/interfaces/http/IMedical";
import { IReceipt } from "../../core/interfaces/http/IReceipt";
import { IpdForm, ipdFormModel } from "../../core/models/forms/ipd.form";
import { OpdInWorkForm, OpdInWorkFormModel } from "../../core/models/forms/opd-in-work.form";
import { OpdOutWorkForm, OpdOutWorkFormModel } from "../../core/models/forms/opd-out-work.form";
import { RequisitionPayload } from "../../core/models/payloads/requisition.payload";
import { RequisitionWrapperService } from "../../core/services/wrapper/requisition-wrapper.service";
import { RightWithdrawnViewModel } from "../../core/views/right-withdrawn.view";
import { ConfirmOpdOutWorkModalComponent } from "../confirm-opd-out-work-modal/confirm-opd-out-work-modal.component";

@Component({
	selector: "app-requisition-record-form-modal",
	templateUrl: "./requisition-record-form-modal.component.html",
	styleUrls: ["./requisition-record-form-modal.component.scss"]
})
export class RequisitionRecordFormModalComponent extends BaseComponent implements OnInit {
	isLoading = true;
	isSubmitting = false;
	companyDetails: CompanyViewModel | null = null;

	masterDataEnum = MasterDataEnum;
	formGroupEmp: FormGroup<EmployeeForm>;
	formGroupPatient: FormGroup<PatientForm>;
	formGroupRegister: FormGroup<SocialWorkRegisterForm>;
	formGroupAssessment: FormGroup<AssessmentDisabilityForm>;
	opdInWorkFormControl: FormGroup<OpdInWorkForm>; // sum_amount
	opdOutWorkFormControl: FormGroup<OpdOutWorkForm>; // receipt_amount
	ipdFormControl: FormGroup<IpdForm>; // sum_amount
	defaultMedicalAmount: number | null = null;
	modalSearchType = "";
	isCreateMode = this.data.mode === "create";
	isEditMode = this.data.mode === "edit";
	isViewMode = this.data.mode === "view";
	referralId = this.data.referralId;
	requisitionId = this.data.requisitionId;
	dataPatientSearch = this.data.dataPatientSearch;
	searchHospitalOption = this.data.searchHospitalOption;
	diseaseOption = this.data.diseaseOption;
	devicesOption = this.data.devicesOption;
	isPersonnelInside = this.data.isPersonnelInside;
	typeRequisition: number | undefined = undefined;

	isOpdInWork = this.isCreateMode
		? this.data.requisitionType === RequisitionTypeEnum.OPD_IN_WORK
		: this.isViewMode
		? this.typeRequisition === 1
		: this.data.requistionModalData
		? this.data.requistionModalData.type_requisition === 1
		: this.typeRequisition === 1;

	isOpdOutWork = this.isCreateMode
		? this.data.requisitionType === RequisitionTypeEnum.OPD_OUT_WORK
		: this.isViewMode
		? this.typeRequisition === 2
		: this.data.requistionModalData
		? this.data.requistionModalData.type_requisition === 2
		: this.typeRequisition === 2;

	isIpd = this.isCreateMode
		? this.data.requisitionType === RequisitionTypeEnum.IPD
		: this.isViewMode
		? this.typeRequisition === 3
		: this.data.requistionModalData
		? this.data.requistionModalData.type_requisition === 3
		: this.typeRequisition === 3;

	isEmployee = this.data.isEmployee;
	isInvoice = this.data.isInvoice;

	dataReferralListByPatient: any = [];
	consultingListByPatient: any = [];
	consultingListBySocialId: any = [];
	statusEnum = StatusEnum;
	tabEnum = TabEnum;
	requisitionTypeEnum = RequisitionTypeEnum;
	requisitionTabEnum = RequisitionTabEnum;
	dataMedicalService: ExpenseViewModel[] = [];
	dataSuggestion: SuggestionViewModel[] = [];
	pageConfigHospital: IHospitalFilters = {
		group_by_hospital_enabled: "1"
	};
	rightWithdrawnData: RightWithdrawnViewModel;
	isAvailableFundsCheck: boolean;
	isDentistryAmountExceedAvailableFunds: boolean;
	isAvailableFundsExceedReceiptAmount: boolean;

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
		sex: "",
		working_status: "",
		date_die: "",
		relationshipName: "",
		relationships_text: "",
		status_die: 0
	};

	tabActive: RequisitionTabEnum | undefined = undefined;

	// table list for each modal
	receiptInfoList: IReceipt[] = [];
	medicalFeesDiseaseList: IMedical[] = [];
	devicesList: IDevice[] = [];

	historyMedicalList: IMedical[] = [];
	historyDevicesList: IDevice[] = [];

	currentEmployeeCode: string;
	initPageFilter = { page: 0, per_page: 5 };

	pageIndexHistoryDevices: number = this.initPageFilter.page;
	pageSizeHistoryDevices: number = this.initPageFilter.per_page;
	lengthHistoryDevices: number = 0;

	pageIndexHistoryMedical: number = this.initPageFilter.page;
	pageSizeHistoryMedical: number = this.initPageFilter.per_page;
	lengthHistoryMedical: number = 0;

	numberToCurrency = numberToCurrency;
	formatToThaiDate = formatToThaiDate;

	constructor(
		private translocoService: TranslocoService,
		private fb: FormBuilder,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<RequisitionRecordFormModalComponent>,
		private matDialogRefRegister: MatDialogRef<SocialWorkRegisterModalComponent>,
		private requisitionWrapperService: RequisitionWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			mode: string;
			dataPatientSearch: PatientSearchViewModel;
			searchHospitalOption: any;
			diseaseOption: DiseaseViewModel[];
			devicesOption: DeviceViewModel[];
			isPersonnelInside: boolean | null;
			requisitionType: string;
			requisitionId: number;
			requistionModalData: any;
			referralId: number;
			isEmployee?: boolean;
			isInvoice: boolean;
		},
		// new add
		private matDialog: MatDialog
	) {
		super();
	}

	ngOnInit() {
		this.initializeForm();
		this.checkMenuActive();
		if (this.isEditMode || this.isViewMode) this.loadDetail();
		if (this.isCreateMode && this.dataPatientSearch.employee.code) {
			this.currentEmployeeCode = this.dataPatientSearch.employee.code;
			this.getHistoryMedicalListByEmployeeCode(this.dataPatientSearch.employee.code, this.initPageFilter);
			this.getHistoryDeviceListByEmployeeCode(this.dataPatientSearch.employee.code, this.initPageFilter);
		}
		if (this.isCreateMode && this.isOpdOutWork) {
			setTimeout(() => {
				this.openConfirmOpdOutWork();
			}, TAB_LOAD_DELAY);
		}
	}

	initializeForm() {
		this.formGroupEmp = this.fb.group<EmployeeForm>(new EmployeeForm());
		this.formGroupPatient = this.fb.group<PatientForm>(new PatientForm());
		this.formGroupRegister = this.fb.group<SocialWorkRegisterForm>(new SocialWorkRegisterForm());
		this.formGroupAssessment = this.fb.group<AssessmentDisabilityForm>(new AssessmentDisabilityForm());
		this.opdInWorkFormControl = this.fb.group<OpdInWorkForm>(new OpdInWorkForm());
		this.opdOutWorkFormControl = this.fb.group<OpdOutWorkForm>(new OpdOutWorkForm());
		this.ipdFormControl = this.fb.group<IpdForm>(new IpdForm());
		if (this.dataPatientSearch) {
			this.formGroupEmp.patchValue(this.dataPatientSearch.employee);
			this.formGroupPatient.patchValue(this.dataPatientSearch.patient);
			this.dataPatientAndEmployee = this.dataPatientSearch;
			this.dataEmployee = this.dataPatientSearch.employee;
			this.dataPatient = this.dataPatientSearch.patient;
		}
		// change event
		this.formGroupPatient.get("name")?.valueChanges.subscribe(value => {
			if (!!value) {
				if (this.dataPatient.code) this.isInternalPatient = true;
				else this.isInternalPatient = false;
			} else {
				if (this.isInternalPatient !== undefined) this.isInternalPatient = undefined;
			}
		});

		// opd out work change event
		this.opdOutWorkFormControl.controls.back_payment.valueChanges.subscribe(value => {
			if (value) {
				this.calculateRightWithdrawn(false);
			} else {
				this.calculateRightWithdrawn();
			}
		});
		this.opdOutWorkFormControl.controls.available_funds.valueChanges.subscribe(value => {
			const { balance_amount } = this.opdOutWorkFormControl.controls;
			if (balance_amount.value && value) {
				if (value > balance_amount.value) {
					this.isAvailableFundsCheck = true;
				} else {
					this.isAvailableFundsCheck = false;
				}
			}
		});

		// ค่าทันตกรรมจะต้องน้อยกว่าหรือเท่ากับจำนวนเงินที่เบิกได้
		// dentistry_amount < available_funds
		this.opdOutWorkFormControl.controls.dentistry_amount.valueChanges.subscribe(value => {
			const { available_funds } = this.opdOutWorkFormControl.controls;
			if (available_funds.value && value) {
				if (value > available_funds.value) {
					this.isDentistryAmountExceedAvailableFunds = true;
				} else {
					this.isDentistryAmountExceedAvailableFunds = false;
				}
			}
		});
		this.opdOutWorkFormControl.controls.available_funds.valueChanges.subscribe(value => {
			const { dentistry_amount } = this.opdOutWorkFormControl.controls;
			if (dentistry_amount.value && value) {
				if (dentistry_amount.value > value) {
					this.isDentistryAmountExceedAvailableFunds = true;
				} else {
					this.isDentistryAmountExceedAvailableFunds = false;
				}
			}
		});

		// จำนวนเงินที่เบิกได้จะต้องน้อยกว่าหรือเท่ากับจำนวนเงินทั้งหมด
		// available_funds < receipt_amount
		this.opdOutWorkFormControl.controls.available_funds.valueChanges.subscribe(value => {
			const { receipt_amount } = this.opdOutWorkFormControl.controls;
			if (receipt_amount.value && value) {
				if (value > receipt_amount.value) {
					this.isAvailableFundsExceedReceiptAmount = true;
				} else {
					this.isAvailableFundsExceedReceiptAmount = false;
				}
			}
		});
		this.opdOutWorkFormControl.controls.receipt_amount.valueChanges.subscribe(value => {
			const { available_funds } = this.opdOutWorkFormControl.controls;
			if (available_funds.value && value) {
				if (available_funds.value > value) {
					this.isAvailableFundsExceedReceiptAmount = true;
				} else {
					this.isAvailableFundsExceedReceiptAmount = false;
				}
			}
		});

		// default value
		this.opdInWorkFormControl.controls.type_medical.patchValue(1);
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

		return diffDays;
	}

	loadDetail() {
		if (this.requisitionId) {
			this.requisitionWrapperService
				.getRequisitionDetail(this.requisitionId)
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
						this.dataPatientAndEmployee = {
							patient: response.patient,
							employee: response.employee
						};
						this.getReceiptListById();
						this.getMedicalListById();
						this.getDeviceListById();

						this.currentEmployeeCode = response.employee.employee_code;
						this.getHistoryMedicalListByEmployeeCode(response.employee.employee_code, this.initPageFilter);
						this.getHistoryDeviceListByEmployeeCode(response.employee.employee_code, this.initPageFilter);
						this.typeRequisition = response.type_requisition;
						if (response.type_requisition === 1) {
							this.isOpdInWork = true;
							this.opdInWorkFormControl.patchValue(OpdInWorkFormModel.mapFromViewModel(response));
							this.opdInWorkFormControl.controls.hospital_type.patchValue(response.hospital_type);
						}
						if (response.type_requisition === 2) {
							this.isOpdOutWork = true;
							this.opdOutWorkFormControl.patchValue(OpdOutWorkFormModel.mapFromViewModel(response));
							this.opdOutWorkFormControl.controls.hospital_type.patchValue(response.hospital_type);
						}
						if (response.type_requisition === 3) {
							this.isIpd = true;
							this.ipdFormControl.patchValue(ipdFormModel.mapFromViewModel(response));
						}
						this.isInvoice = response.referralNote_id !== 0;
					},
					error: err => {
						return this.utilityService.displayErrorSnackbar(err);
					}
				});
		}
	}

	getReceiptListById() {
		this.requisitionWrapperService
			.getReceiptListById(this.requisitionId)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.receiptInfoList = response.items;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	getMedicalListById() {
		this.requisitionWrapperService
			.getMedicalListById(this.requisitionId)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.medicalFeesDiseaseList = response.items;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	getDeviceListById() {
		this.requisitionWrapperService
			.getDeviceListById(this.requisitionId)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.devicesList = response.items.map(e => ({
						...e,
						device_name: `${e.device.device_code} - ${e.device.device_name}`,
						device_amount: e.device.device_amount,
						device_id: e.device.id
					}));
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	getHistoryMedicalListByEmployeeCode(employee_code: string, filter: IPaginationFilters) {
		this.requisitionWrapperService
			.getHistoryMedicalList(employee_code, filter)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					// console.log("getHistoryDeviceListByEmployeeCode response >>>", response);
					this.historyMedicalList = response.items;
					this.pageIndexHistoryMedical = response.page;
					this.lengthHistoryMedical = response.total_record || 0;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}
	pageChangeHistoryMedicalList(event?: PageEvent) {
		if (event && this.currentEmployeeCode) {
			this.getHistoryDeviceListByEmployeeCode(this.currentEmployeeCode, {
				page: event.pageIndex,
				per_page: event.pageSize
			});
		}
	}

	getHistoryDeviceListByEmployeeCode(employee_code: string, filter: IPaginationFilters) {
		this.requisitionWrapperService
			.getHistoryDeviceList(employee_code, filter)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					// console.log("getHistoryDeviceListByEmployeeCode response >>>", response);
					this.historyDevicesList = response.items;
					this.pageIndexHistoryDevices = response.page;
					this.lengthHistoryDevices = response.total_record || 0;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}
	pageChangeHistoryDeviceList(event?: PageEvent) {
		if (event && this.currentEmployeeCode) {
			this.getHistoryDeviceListByEmployeeCode(this.currentEmployeeCode, {
				page: event.pageIndex,
				per_page: event.pageSize
			});
		}
	}

	checkMenuActive() {
		this.tabActive = RequisitionTabEnum.PATIENT_TYPE;
	}
	onTabChange(tab: RequisitionTabEnum) {
		if (tab === RequisitionTabEnum.MEDICAL_FEE_DISEASE) {
			if (this.isOpdInWork) {
				this.defaultMedicalAmount = this.opdInWorkFormControl.controls.sum_amount.value;
			} else if (this.isOpdOutWork) {
				this.defaultMedicalAmount = this.opdOutWorkFormControl.controls.receipt_amount.value;
			} else if (this.isIpd) {
				this.defaultMedicalAmount = this.ipdFormControl.controls.sum_amount.value;
			}
		}
		if (tab !== this.tabActive) {
			this.tabActive = tab;
		}
	}

	openConfirmOpdOutWork() {
		const dialogRef = this.matDialog.open(ConfirmOpdOutWorkModalComponent, {
			width: MODAL_WIDTH_XS,
			autoFocus: false,
			data: {
				employeeCode: this.dataPatientAndEmployee.employee.code
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response.data) {
						this.rightWithdrawnData = response.data;
						this.calculateRightWithdrawn();
					} else {
						this.matDialogRef.close();
					}
				}
			});
	}

	calculateRightWithdrawn(now: boolean = true) {
		if (this.rightWithdrawnData) {
			const { withdrawn_fund_now, right_now, withdrawn_fund_old, right_old } = this.rightWithdrawnData;
			const balanceAmount = now ? right_now - withdrawn_fund_now : right_old - withdrawn_fund_old;
			this.opdOutWorkFormControl.controls.withdrawn_funds.patchValue(now ? withdrawn_fund_now : withdrawn_fund_old);
			this.opdOutWorkFormControl.controls.balance_amount.patchValue(balanceAmount);
		}
	}

	callServiceRequisitionRecord(payload: RequisitionPayload) {
		this.isSubmitting = true;
		const serviceCall = this.isEditMode
			? this.requisitionWrapperService.updateRequisition(payload)
			: this.requisitionWrapperService.createRequisition(payload);
		serviceCall
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel("Requisition created successfully");
					this.matDialogRefRegister.close(response);
				},
				error: err => {
					console.log("err==>", err);
					if (err.error.message) {
						return this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					} else return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	onSubmit() {
		// opd in work case
		if (this.isOpdInWork) {
			this.opdInWorkFormControl.markAllAsTouched();
			if (this.opdInWorkFormControl.invalid) {
				this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
				return;
			}

			const payload = RequisitionPayload.mapFromOpdInWorkFormModel(
				this.opdInWorkFormControl.getRawValue() as OpdInWorkFormModel
			);
			payload.mapEmployeeAndPatient(this.dataPatientAndEmployee as PatientSearchViewModel);
			payload.setRequistionType(1); // opd in work is 1
			payload.setReferralData(this.referralId ?? 0); // zero is no referral
			payload.mapReceiptData(this.receiptInfoList);
			payload.mapMedicalFeeDiseasesData(this.medicalFeesDiseaseList);
			payload.mapDevicesData(this.devicesList);
			this.callServiceRequisitionRecord(payload);
		}
		// opd out work case
		if (this.isOpdOutWork) {
			this.opdOutWorkFormControl.markAllAsTouched();
			if (this.opdOutWorkFormControl.invalid) {
				this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
				return;
			}

			if (this.isDentistryAmountExceedAvailableFunds) {
				this.utilityService.displayErrorSnackbarWithMessage("ค่าทันตกรรมจะต้องน้อยกว่าหรือเท่ากับจำนวนเงินที่เบิกได้");
				return;
			}

			if (this.isAvailableFundsExceedReceiptAmount) {
				this.utilityService.displayErrorSnackbarWithMessage(
					"จำนวนเงินที่เบิกได้จะต้องน้อยกว่าหรือเท่ากับจำนวนเงินทั้งหมด"
				);
				return;
			}

			if (this.isAvailableFundsCheck) {
				this.utilityService.displayErrorSnackbarWithMessage("จำนวนเงินที่เบิกได้เกินจากจำนวนเงินคงเหลือ");
				return;
			}

			const payload = RequisitionPayload.mapFromOpdOutWorkFormModel(
				this.opdOutWorkFormControl.getRawValue() as OpdOutWorkFormModel
			);
			payload.mapEmployeeAndPatient(this.dataPatientAndEmployee as PatientSearchViewModel);
			payload.setRequistionType(2); // opd out work is 2
			payload.setReferralData(this.referralId ?? 0); // zero is no referral
			payload.mapMedicalFeeDiseasesData(this.medicalFeesDiseaseList);
			payload.mapDevicesData(this.devicesList);

			this.isSubmitting = true;
			if (this.isEditMode) {
			} else {
			}
			this.callServiceRequisitionRecord(payload);
		}

		// ipd case
		if (this.isIpd) {
			this.ipdFormControl.markAllAsTouched();
			if (this.ipdFormControl.invalid) {
				this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
				return;
			}

			const payload = RequisitionPayload.mapFromIpdFormModel(this.ipdFormControl.getRawValue() as ipdFormModel);
			payload.mapEmployeeAndPatient(this.dataPatientAndEmployee as PatientSearchViewModel);
			payload.setRequistionType(3); // ipd out work is 3
			payload.setReferralData(this.referralId ?? 0); // zero is no referral
			payload.mapMedicalFeeDiseasesData(this.medicalFeesDiseaseList);
			payload.mapDevicesData(this.devicesList);

			this.callServiceRequisitionRecord(payload);
		}
	}

	onDelete() {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("คุณต้องการลบใบเบิกค่ารักษานี้หรือไม่", {}, "shared"),
					title: this.translocoService.selectTranslate("ลบใบเบิกค่ารักษา", {}, "shared"),
					deleteActionCallback: () => this.deleteRequisition(this.requisitionId),
					successMsg: this.translocoService.translate("Requisition delete successfully", {}, "shared")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.matDialogRef.close(response);
					}
				}
			});
	}

	deleteRequisition = (id: number) => {
		return this.requisitionWrapperService.deleteRequisition(id);
	};

	onRemoveReceiptFromList(index: number) {
		this.receiptInfoList.splice(index, 1);
	}

	onRemoveMedicalFromList(index: number) {
		this.medicalFeesDiseaseList.splice(index, 1);
	}

	onRemoveDeviceFromList(index: number) {
		this.devicesList.splice(index, 1);
	}
}