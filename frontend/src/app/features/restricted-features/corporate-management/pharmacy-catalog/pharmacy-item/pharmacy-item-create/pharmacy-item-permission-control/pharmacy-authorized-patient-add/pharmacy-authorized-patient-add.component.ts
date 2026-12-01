import { AfterViewInit, ChangeDetectorRef, Component, Inject, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEBOUNCE_TIME, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { EMPTY, Observable, debounceTime, finalize, switchMap, takeUntil, tap } from "rxjs";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { SelectionModel } from "@angular/cdk/collections";
import { GenericTableComponent } from "@ui/tables/generic-table/generic-table.component";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { formatLocalDateTime, getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";

@Component({
	selector: "app-pharmacy-authorized-patient-add",
	templateUrl: "./pharmacy-authorized-patient-add.component.html",
	styleUrls: ["./pharmacy-authorized-patient-add.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class PharmacyAuthorizedPatientAddComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("GenericTableComponent") genericTableComponent?: GenericTableComponent;
	@ViewChild("patientNameTemplate") patientNameTemplate!: TemplateRef<any>;
	@ViewChild("patientIdTemplate") patientIdTemplate!: TemplateRef<any>;

	public isLoading = true;
	public isPatientLoading = false;
	public totalItems: number = 0;
	public searchPatientResourceControl = new FormControl<string>("");
	public searchPatientControl = new FormControl<string>("");
	public columns: ITableColumn<PatientViewModel>[] = [];
	public rowResourceSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	public rowPatientSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	public selectedResourceList: any = [];
	public selectedPatientList: any = [];
	public resourceData: PatientViewModel[] = [];
	public patientData: PatientViewModel[] = [];
	private companyDetails?: CompanyViewModel;
	public patientStatusConditionsFormControl = new FormControl<number | null>(1);
	public isExpiryControl = new FormControl<string | null>("N");
	public startDateControl = new FormControl<string | null>(getCurrentLocalDateTime(), {
		validators: [Validators.required],
		nonNullable: true
	});
	public endDateControl = new FormControl<string | null>(null);
	public todayDate = getCurrentLocalDateTime();

	pageConfig: ICommonFilters = {
		q: {
			filters: { status: true },
			searches: {},
			orSearches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	public listRadio: IRadio[] = [
		{
			label: "No Expiry Date",
			thaiLabel: "ไม่มีวันหมดอายุ",
			value: "N"
		},
		{
			label: "Set Period",
			thaiLabel: "กำหนดระยะเวลา",
			value: "Y"
		}
	];

	constructor(
		private matDialogRef: MatDialogRef<PharmacyAuthorizedPatientAddComponent>,
		private companyWrapperService: CompanyWrapperService,
		private patientWrapperService: PatientWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private pharmacyItemWrapperService: CorpPharmacyItemWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			permissionId: number;
		},
		private cdRef: ChangeDetectorRef
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	get patientPageNumber(): number {
		return 1;
	}

	ngOnInit() {
		this.searchValueChanges();
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				switchMap(response => {
					this.companyDetails = response;
					return EMPTY;
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {},
				error: err => {}
			});
	}

	public searchValueChanges() {
		this.searchPatientResourceControl.valueChanges
			.pipe(debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$))
			.subscribe({
				next: searchStr => {
					if (this.pageConfig.q.orSearches) {
						let searchString = searchStr?.trim();
						this.pageConfig.q.orSearches = {
							id: searchString,
							firstName: searchString,
							firstName_th: searchString,
							lastName: searchString,
							lastName_th: searchString,
							middleName: searchString,
							middleName_th: searchString
						};
					}
					this.isLoading = true;
					this.getPatientList();
				}
			});
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.getPatientList();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["patientFullName"],
				fieldId: "patientFullName",
				cellTemplate: this.patientNameTemplate,
				width: "70%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["patientId"],
				cellTemplate: this.patientIdTemplate,
				fieldId: "patientId",
				width: "20%"
			}
		];
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.getPatientList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getPatientList();
	}

	getPatientCount = (orgId: string | undefined) => {
		return this.patientWrapperService.getPatientCount(orgId as string, this.pageConfig);
	};

	getPatientList() {
		this.patientWrapperService
			.getPatientCount(this.companyDetails?.idUlid as string, this.pageConfig)
			.pipe(finalize(() => (this.isLoading = false)))
			.subscribe({
				next: response => {
					this.totalItems = response;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});

		this.patientWrapperService
			.getAllPatients(this.companyDetails?.idUlid as string, this.pageConfig)
			.pipe(finalize(() => (this.isLoading = false)))
			.subscribe({
				next: response => {
					this.patientData = response.items;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	openPatientNotFoundDialog() {}

	rowResourceSelectionChanged(data: any) {
		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);
		this.selectedResourceList = data;
	}

	rowUserSelectionChanged(data: any) {
		this.rowPatientSelection.clear();
		this.rowPatientSelection.select(...data);
		this.selectedPatientList = data;
	}

	moveResources() {
		this.resourceData = this.selectedResourceList;
	}

	movePatient() {
		for (const index in this.selectedPatientList) {
			let selectedPatient = this.selectedPatientList[index];
			const removePatientIndex = this.resourceData.findIndex(ele => ele.idUlid === selectedPatient.idUlid);
			if (removePatientIndex != -1) {
				this.resourceData.splice(removePatientIndex, 1);
			}
		}
		this.rowResourceSelection.clear();
	}

	public selectAllResourceChange(checked: boolean) {}

	public onActiveStatusPlanChange() {
		if (this.isExpiryControl.value === "Y") {
			this.endDateControl.setValidators([Validators.required]);
		} else {
			this.endDateControl.clearValidators();
		}

		this.endDateControl.updateValueAndValidity();
		this.cdRef.detectChanges();
	}

	public onCreatePatient() {
		if (
			this.patientStatusConditionsFormControl.invalid ||
			this.isExpiryControl.invalid ||
			this.startDateControl.invalid ||
			this.endDateControl.invalid ||
			!this.resourceData.length
		) {
			return;
		}

		let finalUserList = this.resourceData.map(patient => {
			let data = {
				patient_id: patient.patientId,
				patient_uuid: patient.idUlid,
				patient_full_name: patient.patientFullName
			};
			return data;
		});

		let startDate: any = this.startDateControl.value;
		let endDate: any = this.isExpiryControl.value === "N" ? this.endDateControl.setValue("") : this.endDateControl.value;
		let payload: any = {
			permission_control_id: this.data.permissionId,
			is_active: this.patientStatusConditionsFormControl.value ? 1 : 0,
			start_date: formatLocalDateTime(startDate, "DD-MM-YYYY"),
      is_expiry: this.isExpiryControl.value,
			user_details: finalUserList
		};
		if (this.endDateControl.value) payload["end_date"] = formatLocalDateTime(endDate, "DD-MM-YYYY");

		this.pharmacyItemWrapperService.createPharmacyPermissionPatient(payload).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				const successMessage = this.translocoService.translate("patient_added_successfully", {}, "corpPharmacyCatalog");
				this.utilityService.showSnackBarCloseLabel(successMessage);
				this.matDialogRef.close(res || true);
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}
}
