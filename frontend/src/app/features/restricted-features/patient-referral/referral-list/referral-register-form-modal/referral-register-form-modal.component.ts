import { finalize, Observable, of, tap } from "rxjs";

import { AfterViewInit, Component, Inject, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DIALOG_WIDTH, MODAL_WIDTH_LG, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { RequisitionTypeEnum } from "@shared/enums/requisition.enum";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { RequisitionRecordFormModalComponent } from "../../../requisition/modals/requisition-record-form-modal/requisition-record-form-modal.component";
import { IHospitalFilters } from "../../../setting/core/interfaces/base/IFilters";
import { DeviceViewModel } from "../../../setting/core/models/views/device.view";
import { DiseaseViewModel } from "../../../setting/core/models/views/disease.view";
import { HospitalWrapperService } from "../../../setting/core/services/wrapper/hospital-wrapper.service";
import { MasterDataWrapperService } from "../../../setting/core/services/wrapper/master-data-wrapper.service";
import { PersonnelInformationSearchModalComponent } from "../../../setting/shared-modal/personnel-information-search-modal/personnel-information-search-modal.component";
import { AccidentReferralFormModalComponent } from "../../../social-work/shared-modal/accident-referral-form-modal/accident-referral-form-modal.component";
import { IPaginationFilters } from "../../core/interfaces/IFilters";
import { EmployeeForm } from "../../core/models/forms/employee.form";
import { PatientForm } from "../../core/models/forms/patient.form";
import { PatientViewModel } from "../../core/models/views/patient.view";
import { PatientSearchViewModel } from "../../core/models/views/patient-search.view";
import { ReferralByPatientViewModel } from "../../core/models/views/referral-by-patient.view";
import { PatientReferralWrapperService } from "../../core/services/wrapper/patient-referral-wrapper.service";
import { ReferralSubFormModalComponent } from "../referral-sub-form-modal/referral-sub-form-modal.component";

@Component({
	selector: "app-referral-register-form-modal",
	templateUrl: "./referral-register-form-modal.component.html",
	styleUrls: ["./referral-register-form-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "patientReferral" }]
})
export class ReferralRegisterFormModalComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("clinicActionTemplate") clinicActionTemplate!: TemplateRef<any>;

	isProcessing = false;
	columns: ITableColumn<ClinicViewModel>[] = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;
	isLoading = false;
	isFilterEmpty: boolean = true;
	modalSearchType = "";
	formGroupEmp: FormGroup<EmployeeForm>;
	formGroupPatient: FormGroup<PatientForm>;
	statusEnum = StatusEnum;
	isEditMode = this.data.isEditMode;
	isViewMode = this.data.isViewMode;
	referralId = this.data.referralId;
	dataPatientSearch = this.data.dataPatientSearch;
	isEmployee = this.data.isEmployee;
	isPersonnelInside = this.data.isPersonnelInside;
	requisitionTypeEnum = RequisitionTypeEnum;
	pageConfigHospital: IHospitalFilters = {
		group_by_hospital_enabled: "1"
	};
	searchHospitalOption: any = [];
	diseaseOption = this.data.diseaseOption;
	devicesOption = this.data.devicesOption;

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

	dataReferralListByPatient: ReferralByPatientViewModel[] = [];

	currentPatientCode: string;
	initPageFilter = { page: 0, per_page: 5 };
	pageIndex: number = this.initPageFilter.page;
	pageSize: number = this.initPageFilter.per_page;
	length: number = 0;

	formatToThaiDate = formatToThaiDate;

	constructor(
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			isViewMode: boolean;
			referralId: string;
			dataPatientSearch: PatientSearchViewModel;
			isEmployee: boolean;
			isPersonnelInside?: boolean;
			diseaseOption?: DiseaseViewModel[];
			devicesOption?: DeviceViewModel[];
		},
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private fb: FormBuilder,
		private patientReferralWrapperService: PatientReferralWrapperService,
		private utilityService: UtilityService,
		private hospitalWrapperService: HospitalWrapperService,
		private masterDataWrapperService: MasterDataWrapperService,
		private router: Router
	) {
		super();
	}
	ngOnInit() {
		this.initializeForm();
		if (this.dataPatientSearch) this.getReferralListByPatient(this.dataPatientSearch.patient.code, this.initPageFilter);
		this.getReferralDetail(this.referralId as string);
	}

	getReferralDetail(referralId: string) {
		if (referralId) {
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
	}

	initializeForm() {
		this.formGroupEmp = this.fb.group<EmployeeForm>(new EmployeeForm());
		this.formGroupPatient = this.fb.group<PatientForm>(new PatientForm());
		if (this.dataPatientSearch) {
			this.formGroupEmp.patchValue(this.dataPatientSearch.employee);
			this.formGroupPatient.patchValue(this.dataPatientSearch.patient);
			this.dataPatientAndEmployee = this.dataPatientSearch;
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.getHospitalList();
		}, TABLE_LOAD_DELAY);
	}

	submitHandler() {
		this.isProcessing = true;

		// Demo form processing
		setTimeout(() => {
			this.isProcessing = false;
		}, 1000);
	}

	submitHandlerTemplate() {
		// Demo form processing
		setTimeout(() => {
			this.isProcessing = false;
		}, 1000);
	}

	openConfirmCancelStatusReferralDialog(rowData: ReferralByPatientViewModel) {
		if (rowData.id) {
			const referralTypeText =
				rowData.referral_type === 1
					? "ส่งตัว"
					: rowData.referral_type === 2
					? "ล้างไต"
					: rowData.referral_type === 3
					? "ส่งตัวอุบัติเหตุ"
					: "";
			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: DIALOG_WIDTH,
					data: {
						description: this.translocoService.selectTranslate(
							`ใบ${referralTypeText}เลขที่ ${rowData.forwarding_number} จะถูกยกเลิก ต้องการยกเลิกใบ${referralTypeText}นี้หรือไม่`,
							{},
							"shared"
						),
						confirmText: "Confirm",
						title: this.translocoService.selectTranslate(`ยกเลิกใบ${referralTypeText}`, {}, "shared"),
						deleteActionCallback: () => this.cancelStatusReferral(rowData),
						successMsg: this.translocoService.translate("Referral status update successfully", {}, "shared")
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

	cancelHandler() {
	}

	openSearchPersonnelInfo(type: string) {
		this.modalSearchType = type;
		const dialogRef = this.matDialog.open(PersonnelInformationSearchModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM,
			data: {
				modalSearchType: type,
				showDiedWarning: false
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.dataPatientAndEmployee = response.data;
						this.formGroupPatient.patchValue(response.data.patient);
						this.formGroupEmp.patchValue(response.data.employee);
					}
				}
			});
	}

	clearPatientData() {
		// this.isInternalPatient = undefined;
		this.formGroupPatient.reset();
	}

	getReferralListByPatient(patient_code: string, filter: IPaginationFilters) {
		const filters = {
			page: filter.page ? filter.page + 1 : 1,
			per_page: filter.per_page
		};
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.patientReferralWrapperService
			.getReferralByPatient(patient_code, filters)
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
					this.currentPatientCode = patient_code;
					this.pageIndex = response.page - 1;
					this.length = response.total;
				},
				error: err => {
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChange(event?: PageEvent) {
		if (event && this.currentPatientCode) {
			this.getReferralListByPatient(this.currentPatientCode, {
				page: event.pageIndex,
				per_page: event.pageSize
			});
		}
	}

	openReferralSubForm(
		isEditMode: boolean,
		isViewMode: boolean,
		subFormType?: "referralWork" | "kidneyDialysisWork",
		rowData?: ReferralByPatientViewModel
	) {
		console.log("[ReferralRegisterFormModalComponent] @openReferralSubForm rowData >>>", rowData);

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
					// cancel status case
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
		// TODO: not implement view mode in this function yet
		console.log("openViewRequisitionModule to view rowData >>>", rowData);
		const dialogRef = this.matDialog.open(RequisitionRecordFormModalComponent, {
			width: MODAL_WIDTH_LG,
			autoFocus: false,
			data: {
				mode: "view",
				dataPatientSearch: this.dataPatientAndEmployee,
				// requisitionType: this.requisitionTypeEnum.OPD_IN_WORK, // TODO: how to know the type from view id, mock for now
				searchHospitalOption: this.searchHospitalOption,
				diseaseOption: this.diseaseOption,
				devicesOption: this.devicesOption,
				requisitionId: rowData.requisition_id, // zero for create case
				referralId: rowData.id,
				isEmployee: this.isEmployee,
				isInvoice: true
			}
		});
	}

	openReferralPdfPreview(rowData: ReferralByPatientViewModel) {
		const id = `${rowData.id}`;
		this.isLoading = true;
		this.patientReferralWrapperService
			.getReportPdf(id)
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

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "index",
				width: "3%",
				type: "sequence"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Referral From", {}, "patientReferral"),
				valueFieldPath: ["clinicId"],
				fieldId: "id",
				width: "15%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Clinic Name", {}, "corpSetup"),
				valueFieldPath: ["title"],
				fieldId: "title",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Clinic Type", {}, "corpSetup"),
				valueFieldPath: ["clinicTypeValue"],
				fieldId: "msoCategory",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Clinic Registration #", {}, "corpSetup"),
				valueFieldPath: ["regNo"],
				fieldId: "registrationNum",
				width: "20%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Phone Number", {}, "corpSetup"),
				valueFieldPath: ["phoneNumberWithCountryCode"],
				fieldId: "phoneNumber",
				width: "20%"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				width: "200px",
				cellTemplate: this.clinicActionTemplate,
				pinned: "right"
			}
		];
	}
}