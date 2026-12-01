import { AfterViewInit, Component, Inject, OnInit, SimpleChanges, TemplateRef, ViewChild } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipInputs } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { EMPTY, Observable, Subscription, debounceTime, finalize, switchMap, takeUntil, tap } from "rxjs";
import { OrganizationStaffTypeEnum } from "@shared/enums/organization-staff-type.enum";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DEBOUNCE_TIME, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { StaffListViewModel,StaffAssignViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { FormControl, Validators } from "@angular/forms";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { SelectionModel } from "@angular/cdk/collections";
import { getCurrentLocalDateTime, formatDate, formatLocalDateTime } from "@shared/functions/date.functions";
import { GenericTableComponent } from "@ui/tables/generic-table/generic-table.component";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { CorpPharmacyPermissionUserPayload } from "@shared/models/payload/corp-pharmacy-auth-user.payload";

@Component({
	selector: "app-pharmacy-authorized-user-add",
	templateUrl: "./pharmacy-authorized-user-add.component.html",
	styleUrls: ["./pharmacy-authorized-user-add.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class PharmacyAuthorizedUserAddComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("staffNameTemplate") staffNameTemplate!: TemplateRef<any>;
	@ViewChild("staffTypeTemplate") staffTypeTemplate!: TemplateRef<any>;
	@ViewChild("GenericTableComponent") genericTableComponent?: GenericTableComponent;

	public keyWords: IChipInputs[] = [];
	public isLoading = true;
	public isUserLoading = false;
	public options: Array<AutoCompleteOption<any>>;
	private companyDetails?: CompanyViewModel;
	public columns: ITableColumn<StaffListViewModel>[] = [];
	public staffData: StaffListViewModel[] = [];

	totalItems$: Observable<number>;
	public totalItems: number = 0;
	public searchResourceString = new FormControl<string>("");
	public searchUserString = new FormControl<string>("");
	public rowResourceSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	public rowUserSelection: SelectionModel<any> = new SelectionModel<any>(true, []);
	public selectedResourceList: any = [];
	public selectedUserList: any = [];

	public resourceData: StaffListViewModel[] = [];
	public userData: StaffListViewModel[] = [];
	public staffTypes: IMasterData[] | undefined;
	public userStatusConditionsFormControl = new FormControl<number | null>(1);
	public start_date = new FormControl<string | null>(getCurrentLocalDateTime(), Validators.required);
	public startDate = getCurrentLocalDateTime();
	public selectAllResourceChecked: boolean = false;

	public pageConfig: ICommonFilters = {
		q: {
			filters: { status: true, orgStaffType: 279 },
			pageSize: DEFAULT_PAGE_SIZE,
			searches: {
				staffFullName: null,
				staffId: null,
				idCardNumber: null,
				registration: null,
				deptIdUlid: null,
				deptIdUlids:[],
				roleIds: []
			}
		},
		page: 1
	};
	public staffRoleOptions: AutoCompleteOption<any>[] = [
		{
			id: StaffTypeEnum.DOCTOR,
			value: StaffTypeEnum.DOCTOR,
			data: ""
		},
		{
			id: StaffTypeEnum.NURSE,
			value: StaffTypeEnum.NURSE,
			data: ""
		},
		{
			id: StaffTypeEnum.OTHER_MEDICAL_STAFF,
			value: StaffTypeEnum.OTHER_MEDICAL_STAFF,
			data: ""
		}
	];

	constructor(
		private matDialogRef: MatDialogRef<PharmacyAuthorizedUserAddComponent>,
		private companyWrapperService: CompanyWrapperService,
		private staffWrapperService: StaffWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private pharmacyItemWrapperService: CorpPharmacyItemWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			masterTypes: IPageableData<IMasterData>;
			permissionId: number;
		}
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	get userPageNumber(): number {
		return 1;
	}

	ngOnInit() {
		this.searchValueChanges();
		this.getStaffTypes();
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

	public getInitials(data: string) {
		const strArr = data.split("");
		const arrLen = strArr.length;
		return arrLen > 1 ? strArr[0][0] + strArr[arrLen - 1][0] : strArr[0][0];
	}

	public searchValueChanges() {
		this.searchResourceString.valueChanges.pipe(debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$)).subscribe({
			next: searchStr => {
				if (this.pageConfig.q.searches) {
					this.pageConfig.q.searches.staffFullName = searchStr?.trim();
				}
				this.getStaffList();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.getStaffList();
		}, TABLE_LOAD_DELAY);
	}

	public roleSelectedChanges(role: any) {
		let ids:any;
		ids = [];
		role.forEach((ele:any) => {
			ids.push(this.staffTypes?.find(type => type.label === ele.id || ele.id.includes(type.label))?.idInt)
		});
		//let roleId = this.staffTypes?.find(type => type.label === role.id || role.id.includes(type.label))?.idInt;
		
		if (this.pageConfig.q.filters) {
			this.pageConfig.q.filters.medicalPartyTypes = ids;
		}
		this.getStaffList();
	}

	public departmentSelectedChanges(data: any) {
		let ids:any;
		ids = [];
		data.forEach((ele:any) => {
			ids.push(ele.id)
		});
		if (this.pageConfig.q.searches) {
			this.pageConfig.q.searches.deptIdUlids = ids;
		}
		this.getStaffList();
	}

	useDepartmentApi = (pageConfig: ICommonFilters, search: string) => {
		return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("staff_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: null,
				fieldId: "fullName",
				cellTemplate: this.staffNameTemplate,
				width: "70%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("staff_type", {}, "corpPharmacyCatalog"),
				valueFieldPath: null,
				fieldId: "medicalPartyTypeLabel",
				cellTemplate: this.staffTypeTemplate,
				width: "20%"
			}
		];
	}

	pageChanged(data: PageEvent) {
		//  this.genericTableComponent?._toggleMasterCheckbox()
		this.setFilterPage(this.pageConfig, data);
		this.getStaffList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getStaffList();
	}

	userPageChanged(data: PageEvent) {}

	userSortChanged(data: Sort) {}

	public selectAllResourceChange(checked: boolean) {
		this.selectAllResourceChecked = checked;
		if (!checked) {
			this.rowResourceSelection.clear();
			this.selectedResourceList = [];
		}

		let staffList = this.staffData;
		this.rowResourceSelection.select(...staffList);
		this.selectedResourceList = staffList;

		this.genericTableComponent?._toggleMasterCheckbox();
	}

	private getStaffTypes() {
		this.staffWrapperService
			.getAllStaffType(true)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.staffTypes = response;
				}
			});
	}

	getStaffList() {
		let obs$: Observable<IPageableData<StaffListViewModel>>;
		if (this.pageConfig.q.filters) {
			this.pageConfig.q.filters.organizationIdUlid = this.companyDetails?.idUlid;
		}

		this.staffWrapperService
			.getOrganizationStaffCount(this.companyDetails?.idUlid as string, this.pageConfig)
			.pipe(finalize(() => (this.isLoading = false)))
			.subscribe({
				next: response => {
					this.totalItems = response;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});

		obs$ = this.staffWrapperService.getOrganizationStaffs(this.companyDetails?.idUlid as string, this.pageConfig);

		this.unsubscribeSubscriptionList();
		this.subscriptionList = obs$
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					this.staffData = response.items;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	rowResourceSelectionChanged(data: any) {
		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);
		this.selectedResourceList = data;
	}

	rowUserSelectionChanged(data: any) {
		this.rowUserSelection.clear();
		this.rowUserSelection.select(...data);
		this.selectedUserList = data;
	}

	moveResources() {
		this.resourceData = this.selectedResourceList.map((object: any) => ({ ...object }));
		this.rowResourceSelection.clear();
		this.genericTableComponent?._toggleMasterCheckbox();
	}

	moveUser() {
		for (const index in this.selectedUserList) {
			let selectedUser = this.selectedUserList[index];
			const removeUserIndex = this.resourceData.findIndex(ele => ele.idUlid === selectedUser.idUlid);
			if (removeUserIndex != -1) {
				this.resourceData.splice(removeUserIndex, 1);
			}
		}
		this.selectedUserList = [];
		this.rowResourceSelection.clear();
	}

	get startMaxDate() {
		return null;
	}

	onCreateUser() {
		if (this.start_date.invalid || !this.resourceData.length) {
			return;
		}

		const idUlidSet = new Set();
		const depNameSet = new Set();
		this.resourceData.forEach(obj => {
			const departments = obj.departments;
			departments.forEach(department => {
				idUlidSet.add(department.idUlid);
				depNameSet.add(department.title);
			});
		});
		// console.log(Array.from(depNameSet),Array.from(idUlidSet));

		let finalUserList = this.resourceData.map(user => {
			let data = {
				department_uuid: Array.from(idUlidSet),
				department_name: Array.from(depNameSet),
				staff_uuid: user.idUlid,
				staff_type: user.medicalPartyTypeLabel,
				medical_licenses: user.professionalNumber,
				staff_full_name: user.fullName,
				speciality: []
			};
			return data;
		});

		let startDate: any = this.start_date.value;
		let payload: any = {
			permission_control_id: this.data.permissionId,
			is_active: this.userStatusConditionsFormControl.value ? 1 : 0,
			start_date: formatLocalDateTime(startDate, "DD-MM-YYYY"),
			user_details: finalUserList
		};

		this.pharmacyItemWrapperService.createPharmacyPermissionUser(payload).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				const successMessage = this.translocoService.translate("user_added_successfully", {}, "corpPharmacyCatalog");
				this.utilityService.showSnackBarCloseLabel(successMessage);
				this.matDialogRef.close(res || true);
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}
}
