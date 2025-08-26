import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENUS_KEYS, MAIN_MENU_ROUTES, SUB_MENU_KEYS, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { DEFAULT_PAGE_SIZE, MAX_MODAL_WIDTH, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { ErrorHandlerEnum } from '@shared/enums/error-handler.enum';
import { FilterEnum } from '@shared/enums/filter.enum';
import { ListingTileEnum } from '@shared/enums/listing-tile.enum';
import { formatChipset, getCurrentNursingStation, getDefaultErrorHandlerConfig, hasFilterDataInSessionStorage, removeEmptyOrNullFromObject } from '@shared/functions';
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from '@shared/models/interfaces/computed/IFilter';
import { IFiltersComboConfig } from '@shared/models/interfaces/computed/IFiltersCombo';
import { ScheduleMasterStaffViewModel } from '@shared/models/view/schedule-master-staff.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { ScheduleMasterWrapperService } from '@shared/services/local-services/wrapper/schedule-master-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { finalize, forkJoin } from 'rxjs';
import { StaffFilterComboHelper } from './staff-list-filter-combo.helper';
import { ResourceStatusEnum, ScheduleStatusEnum } from '@shared/enums/schedule-master.enum';
import { IScheduleMasterStaffFilters } from '@shared/models/interfaces/filters/IScheduleMasterStaffFilters';
import { AddStaffComponent } from '../add-staff/add-staff.component';
import { ActiveTypeEnum } from "@shared/enums/active-types.enum";
import { ALPHA_NUMERIC_REGEXP } from '@shared/constants/regexp';
import { StaffTypeEnum } from '@shared/enums/staff-type.enum';

@Component({
  selector: 'app-staff-list',
  templateUrl: './staff-list.component.html',
  styleUrls: ['./staff-list.component.scss']
})
export class StaffListComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild("hospitalNameTemplate") hospitalNameTemplate!: TemplateRef<any>;
  @ViewChild("departmentNameTemplate") departmentNameTemplate!: TemplateRef<any>;
  @ViewChild("specialityTemplate") specialityTemplate!: TemplateRef<any>;
  @ViewChild("scheduleStatusTemplate") scheduleStatusTemplate!: TemplateRef<any>;
  @ViewChild("resourceStatusTemplate") resourceStatusTemplate!: TemplateRef<any>;
  @ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

  public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.APPOINTMENT_SCHEDULE_MASTER_STAFF_LIST);
  public listingTileEnum = ListingTileEnum;
  public statusEnum = StatusEnum;
  public scheduleStatusEnum = ScheduleStatusEnum;
  public resourceStatusEnum = ResourceStatusEnum;
  public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
    {
      tabName: "doctor",
      icon: "doctor",
      path: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/doctor-list`
    },
    {
      tabName: "other_medical_staff",
      icon: "staff",
      path: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/other-medical-staff-list`
    }
  ];
  public pageTabs = Object.freeze({
    doctorList: 'doctor-list',
    otherMedicalStaff: 'other-medical-staff-list'
  })
  public selectedTab: string = this.pageTabs.doctorList;

  public stafftListData: ScheduleMasterStaffViewModel[] = [];
  public columns: ITableColumn<ScheduleMasterStaffViewModel>[] = [];
  public sessionFilterData: IFilterData;
  public isLoading = true;
  public isEnumLoading = true;
  public isFilterEmpty: boolean = true;
  public hasWriteAccess = false;
  public filterConfig: Array<IFilterConfig> = [];
  public pageConfig: IScheduleMasterStaffFilters = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE,
  };
  public totalItems: number = 0;
  public resetBtnFilter = { value: false };
  public activeFilter: IFiltersComboConfig = {} as any;
  public filtersComboList: IFiltersComboConfig[] = [];
  public scheduleStatusOptions: Array<AutoCompleteOption<any>> = [];
  public resourceStatusOptions: Array<AutoCompleteOption<any>> = [];
	public alphaNumericRegexp = ALPHA_NUMERIC_REGEXP;
	public isNurseView: boolean = false;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private utilityService: UtilityService,
    private translocoService: TranslocoService,
    private breadcrumpV2: BreadcrumbV2Helper,
    private authenticationService: AuthenticationService,
    private _masterDataService: MasterDataService,
    private sharedWrapperService: SharedWrapperService,
    private scheduleMasterWrapperService: ScheduleMasterWrapperService,
    private matDialog: MatDialog,
    private filterComboHelper: StaffFilterComboHelper,
  ) {
    super();
  }

  get pageNumber(): number {
    return (this.pageConfig.page_no as number) || 1;
  }

  ngOnInit(): void {
    this.selectedTab = this.router.url.split("/").pop() ?? this.pageTabs.doctorList;

		const currentUser = this.authenticationService.currentUser;

		this.isNurseView = currentUser.medType.label === StaffTypeEnum.NURSE;

		if(this.isNurseView) {
			if(this.selectedTab == this.pageTabs.doctorList) {
				this.pageConfig.station = [getCurrentNursingStation()];
			} else {
				this.pageConfig.station_uuids = [getCurrentNursingStation()];
			}
		}

		this.getEnumData();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setBreadcrumbV2();
      this.setTableConfig();
      this.setFilterConfig();
      this.setComboFilterConfig();
    }, TABLE_LOAD_DELAY);
  }

  getEnumData() {
    this.isEnumLoading = true;
    forkJoin([
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.SCHEDULE_STATUS }),
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.RESOURCE_STATUS }),
    ])
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isEnumLoading = false))
      )
      .subscribe({
        next: ([scheduleStatus, resourceStatus]) => {
          this.scheduleStatusOptions = scheduleStatus;
          this.resourceStatusOptions = resourceStatus;
          this.loadStaffList();
        }
      });
  }

  public checkForPreviousFilters() {
    const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.APPOINTMENT_SCHEDULE_MASTER_STAFF_LIST);
    if (filterData && filterData.data) {
      this.sessionFilterData = filterData.data;
      this.isFilterEmpty = filterData.isFilterEmpty;
    } else {
      this.loadStaffList();
    }
  }

  public checkPermissions() {
    this.hasWriteAccess = this.authenticationService.hasWriteAccess(
      SUB_MENU_KEYS[MAIN_MENUS_KEYS.appointment].SCHEDULE_MASTER as string
    );
  }

  public handleFilters(filterData: IFilterData) {
    this.handlePageOnFiltersChangeV2(this.pageConfig);
    this.formatFilterParams(filterData);
    this.loadStaffList();
  }

  public pageFilterReset(filterData: any) {
    this.resetBtnFilter = { value: true };
    this.pageConfig = {
      page_no: 1,
      page_size: DEFAULT_PAGE_SIZE,
    }

		const currentUser = this.authenticationService.currentUser;

		this.isNurseView = currentUser.medType.label === StaffTypeEnum.NURSE;

		if(this.isNurseView) {
			if(this.selectedTab == this.pageTabs.doctorList) {
				this.pageConfig.station = [getCurrentNursingStation()];
			} else {
				this.pageConfig.station_uuids = [getCurrentNursingStation()];
			}
		}
  }

  public loadStaffList() {
    if (this.selectedTab == this.pageTabs.doctorList) {
      this.loadDoctorStaffList();
    } else {
      this.loadOtherMedicalStaffList();
    }
  }

  public pageChanged(data: PageEvent) {
    this.setFilterPageV2(this.pageConfig, data);
    this.loadStaffList();
  }

  public sortChanged(data: Sort) {
    this.setSortFieldsV2(this.pageConfig, data);
    this.loadStaffList();
  }

  private setTableConfig() {
    this.columns = [
      {
        columnLabel: this.translocoService.selectTranslate("staff_id", {}, "scheduleMaster"),
        valueFieldPath: ["staff_id"],
        fieldId: "staff_id",
        sortable: true,
      },
      {
        columnLabel: this.translocoService.selectTranslate("staff_name", {}, "scheduleMaster"),
        valueFieldPath: ["staff_name"],
        fieldId: "staff_name",
        sortable: true,
      },
      {
        columnLabel: this.translocoService.selectTranslate("hospital", {}, "scheduleMaster"),
        valueFieldPath: ["hospital_name"],
        fieldId: "hospital_name",
        cellTemplate: this.hospitalNameTemplate,
      },
      {
        columnLabel: this.translocoService.selectTranslate("department", {}, "scheduleMaster"),
        valueFieldPath: ["department_name"],
        fieldId: "department_name",
        cellTemplate: this.departmentNameTemplate,
      },
      {
        columnLabel: this.translocoService.selectTranslate("schedule_status", {}, "scheduleMaster"),
        valueFieldPath: ["schedule_status", "name"],
        fieldId: "schedule_status",
        cellTemplate: this.scheduleStatusTemplate,
      },
      {
        columnLabel: this.translocoService.selectTranslate("resource_status", {}, "scheduleMaster"),
        valueFieldPath: ["resource_status", "name"],
        fieldId: "resource_status",
        cellTemplate: this.resourceStatusTemplate,
      },
      {
        columnLabel: this.translocoService.selectTranslate("action", {}, "scheduleMaster"),
        valueFieldPath: null,
        fieldId: "action",
        cellTemplate: this.actionTemplate,
        pinned: "right"
      },
    ];

    if (this.selectedTab ==  this.pageTabs.doctorList) {
      this.columns.splice(4, 0, {
        columnLabel: this.translocoService.selectTranslate("speciality", {}, "scheduleMaster"),
        valueFieldPath: ["speciality"],
        fieldId: "speciality",
        cellTemplate: this.specialityTemplate,
      });
    }

    if (this.selectedTab ==  this.pageTabs.otherMedicalStaff) {
      this.columns.splice(4, 0, {
        columnLabel: this.translocoService.selectTranslate("role", {}, "scheduleMaster"),
        valueFieldPath: ["role_name"],
        fieldId: "role",
      });
    }
  }


  private setFilterConfig() {
    const items = [
      {
        id: this.selectedTab === this.pageTabs.doctorList ? "staffId" : "staff_id",
        displayValue$: this.translocoService.selectTranslate("staff_id", {}, "scheduleMaster"),
        value: this.selectedTab === this.pageTabs.doctorList ? "staffId" : "staff_id",
      },
      {
        id: this.selectedTab === this.pageTabs.doctorList ? "staffName" : "staff_name",
        displayValue$: this.translocoService.selectTranslate("staff_name", {}, "scheduleMaster"),
        value: this.selectedTab === this.pageTabs.doctorList ? "staffName" : "staff_name",
      }
    ];
    if (this.selectedTab ==  this.pageTabs.doctorList) {
      items.push({
        id: "speciality",
        displayValue$: this.translocoService.selectTranslate("speciality", {}, "scheduleMaster"),
        value: "speciality"
      });
    }
    this.filterConfig = [
      {
        name: FilterEnum.GROUP_SELECT_SEARCH1,
        type: "group_select_search",
        config: {
          inputType: "text",
          isMultiple: true,
          hasPlaceholder: true,
          showCheckbox: true,
          items: items,
          changeType: "change"
        } as IFilterGroupSelectSearchConfig,
        isGroupControl: true
      },
    ];
  }

  public async setComboFilterConfig() {
    await this.filterComboHelper.populateHospitalDepartment()
    this.filtersComboList = [
      this.filterComboHelper.scheduleStatus,
      this.filterComboHelper.resourceStatus,
    ];

		if(!this.isNurseView) {
			this.filtersComboList.splice(0, 1, this.filterComboHelper.hospitalDepartList);
		}

    if(this.selectedTab === this.pageTabs.otherMedicalStaff){
      this.filtersComboList.push(this.filterComboHelper.role);
    }
  }

  public handleFiltersSearch(filterData: IFilterData) {
    this.handlePageOnFiltersChangeV2(this.pageConfig);
    this.formatFilterParams(filterData);
    this.loadStaffList();
  }

  public routeToDetail(staff: ScheduleMasterStaffViewModel) {
    if (this.selectedTab === this.pageTabs.doctorList) {
      this.router.navigateByUrl(`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/view-doctor-schedule/${staff.staff_uuid}`);
    } else {
      this.router.navigateByUrl(`/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/other-staff-schedule/${staff.staff_uuid}`);
    }
  }

  private formatFilterParams(filterData: IFilterData) {
    this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
      ? filterData.groupSelectSearch1?.selectedItemIds?.toString()
      : "";
    this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
    return removeEmptyOrNullFromObject(this.pageConfig);
  }

  public handleComboFilters(filtersData: any) {

    let selectedStatus = filtersData.resource_status.filter((status: any) => status.checked === true);
    if(selectedStatus && selectedStatus.length && selectedStatus.length === 1 ) {
      this.pageConfig.is_active = (selectedStatus[0].label === ActiveTypeEnum.ACTIVE) ? 1 : 0;
    } else{
      delete this.pageConfig.is_active;
    }
    this.formatComboFilterParams(filtersData);
    this.loadStaffList();
  }

  public formatHospitalName(row: ScheduleMasterStaffViewModel) {
    if(this.selectedTab ==  this.pageTabs.otherMedicalStaff) {
      return formatChipset(row?.hospital_details?.map(item => item.name) ?? []);
    } else {
      return formatChipset(row.hospitals ?? []);
    }
	}

  public formatDeptName(row: ScheduleMasterStaffViewModel) {
    if(this.selectedTab ==  this.pageTabs.otherMedicalStaff) {
      return formatChipset(row?.department_details?.map(item => item.name) ?? []);
    } else {
      return formatChipset(row.departments ?? []);
    }
	}

  public formatSpecialityName(row: ScheduleMasterStaffViewModel) {
		return formatChipset(row.speciality ?? []);
	}

  private formatComboFilterParams(filtersData: any) {

    if (filtersData.hospital) {
      this.selectedTab === this.pageTabs.otherMedicalStaff ? this.pageConfig.hospital_uuid = filtersData.hospital : this.pageConfig.hospital = [filtersData.hospital];
    } else {
      delete this.pageConfig.hospital_uuid;
      delete this.pageConfig.hospital;
    }

    if (filtersData.department) {
      this.selectedTab === this.pageTabs.otherMedicalStaff ? this.pageConfig.department_uuid = filtersData.department : this.pageConfig.department = [filtersData.department];
    } else {
      delete this.pageConfig.department_uuid;
      delete this.pageConfig.department;
    }

    const checkedScheduleStatus = filtersData.schedule_status?.filter((item: any) => item.checked);
    if (checkedScheduleStatus?.length) {
      this.pageConfig.schedule_status = this.selectedTab === this.pageTabs.otherMedicalStaff ? checkedScheduleStatus.map((item: any) => item.value) : checkedScheduleStatus.map((item: any) => item.label?.toLowerCase());
    } else {
      delete this.pageConfig.schedule_status;
    }

    const checkedResourceStatus = filtersData.resource_status?.filter((item: any) => item.checked);
    if (checkedResourceStatus?.length) {
      this.pageConfig.resource_status = this.selectedTab === this.pageTabs.otherMedicalStaff ? checkedResourceStatus.map((item: any) => item.value) : checkedResourceStatus.map((item: any) => item.label?.toLowerCase());
    } else {
      delete this.pageConfig.resource_status;
    }

    const checkedRole = filtersData.role_name?.filter((item: any) => item.checked);
    if (checkedRole?.length) {
      this.pageConfig.role_name = checkedRole.map((item: any) => item.value);
    } else {
      delete this.pageConfig.role_name;
    }
  }

  private loadDoctorStaffList() {
    this.isLoading = true;

    this.scheduleMasterWrapperService
      .getDoctorStaffList(this.pageConfig)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: response => {
          this.stafftListData = response.content ?? [];
          this.totalItems = response.total_elements ?? 0;
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }


  private loadOtherMedicalStaffList() {
    this.isLoading = true;

    this.scheduleMasterWrapperService
      .getOtherMedicalStaffList(this.pageConfig)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: response => {
          this.stafftListData = response.content ?? [];
          this.totalItems = response.total_elements ?? 0;
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

  public deleteOtherStaff(row: ScheduleMasterStaffViewModel) {
    this.isLoading = true;

    this.scheduleMasterWrapperService
      .removeOtherStaffs(row.id)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: response => {
          const successMessage = this.translocoService.translate("staff_removed_successfully", {}, "scheduleMaster");
					this.utilityService.showSnackBarCloseLabel(successMessage);
          this.loadStaffList();
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

  openAddStaffModal() {
		const dialogRef = this.matDialog.open(AddStaffComponent, {
			autoFocus: false,
			width: MAX_MODAL_WIDTH,
			data: {
			},
			disableClose: true
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					this.loadStaffList();
				}
			});
	}

  private setBreadcrumbV2(): void {
    this.breadcrumpV2.setBreadcrumbV2({
      headerTitle: this.translocoService.selectTranslate("staff", {}, "breadcrumb"),
      items: [
        {
          label: this.translocoService.selectTranslate("appointment", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}`
        },
        {
          label: this.translocoService.selectTranslate("schedule_master", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}`
        },
        {
          label: this.translocoService.selectTranslate("staff", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff`
        }
      ]
    });
  }
}
