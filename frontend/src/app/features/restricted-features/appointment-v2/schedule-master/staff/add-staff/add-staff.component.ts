import { AfterViewInit, Component, Inject, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { EMPTY, Observable, debounceTime, finalize, skip, switchMap, takeUntil, tap } from "rxjs";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { TranslocoService } from "@jsverse/transloco";
import { DEBOUNCE_TIME, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { StaffListViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { FormControl } from "@angular/forms";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { SelectionModel } from "@angular/cdk/collections";
import { GenericTableComponent } from "@ui/tables/generic-table/generic-table.component";
import { removeDuplicate } from "@shared/functions";
import { cloneDeep } from "lodash";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { ScheduleMasterCreateOtherStaffsPayload } from "@shared/models/payload/schedule-master-create-other-staffs.payload";
import { IScheduleMasterStaffFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { ScheduleMasterStaffViewModel } from "@shared/models/view/schedule-master-staff.view";

@Component({
  selector: 'app-add-staff',
  templateUrl: './add-staff.component.html',
  styleUrls: ['./add-staff.component.scss']
})
export class AddStaffComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("GenericTableComponent") genericTableComponent?: GenericTableComponent;

	public isLoading = false;
	public isSaving = false;
	public isUserLoading = false;
	public selectAllLoading = false;
	private companyDetails?: CompanyViewModel;
	public columns: ITableColumn<StaffListViewModel>[] = [];
	public staffData: StaffListViewModel[] = [];

	totalItems$: Observable<number>;
	public totalItems: number = 0;
	public resourceAllControl = new FormControl<boolean>(false);
	public userAllControl = new FormControl<boolean>(false);
	public searchResourceString = new FormControl<string>("");
	public searchUserString = new FormControl<string>("");
	public rowResourceSelection: SelectionModel<StaffListViewModel> = new SelectionModel<StaffListViewModel>(true, [], false, (o1, o2) => o1.idUlid === o2.idUlid);
	public rowUserSelection: SelectionModel<StaffListViewModel> = new SelectionModel<StaffListViewModel>(true, [], false, (o1, o2) => o1.idUlid === o2.idUlid);
	public selectedResourceList: StaffListViewModel[] = [];
	public selectedUserList: StaffListViewModel[] = [];

	public resourceData: StaffListViewModel[] = [];
	public userData: StaffListViewModel[] = [];
	public staffTypes: IMasterData[] | undefined;

  // Note: since the pagination is on server side, this is used to maintain the selected items count
  public selectedStaffsCount: number = 0;

  // Note: below two variables to retain row selection after server side pagination
  private selectedStaffIds: Set<string> = new Set();
  private selectedStaffs: SelectionModel<StaffListViewModel> = new SelectionModel<StaffListViewModel>(true, [], false, (o1, o2) => o1.idUlid === o2.idUlid);

  public stafftListData: ScheduleMasterStaffViewModel[] = [];
  public rowSelectionFormatter: ITableRowSelectionFormatter = {};

	public pageConfig: ICommonFilters = {
		q: {
			filters: { status: true },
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

  public staffsPageConfig: IScheduleMasterStaffFilters = {
    page_no: 1,
    page_size: 2000,
  };

	constructor(
		private matDialogRef: MatDialogRef<AddStaffComponent>,
		private companyWrapperService: CompanyWrapperService,
		private staffWrapperService: StaffWrapperService,
    private scheduleMasterWrapperService: ScheduleMasterWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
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

  get isResourceIndeterminate(): boolean {
    return this.resourceAllControl.value ? false : this.totalItems > 0 && this.selectedResourceList.length > 0 && this.selectedResourceList.length < this.totalItems;
  }
  
  get isUserIndeterminate(): boolean {
    return this.resourceData.length > 0 && this.selectedUserList.length > 0 && this.selectedUserList.length < this.resourceData.length;
  }

	ngOnInit() {
    this.loadOtherMedicalStaffList();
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

	private searchValueChanges() {
		this.searchResourceString.valueChanges.pipe(skip(1), debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$)).subscribe({
			next: searchStr => {
				if (this.pageConfig.q.searches) {
					this.pageConfig.q.searches.staffFullName = searchStr?.trim();
				}
        this.pageConfig.page = 1;
				this.getStaffList();
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("staff_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["fullName"],
				fieldId: "fullName",
				pinned: "left",
				sortable: true
			}
		];
	}

	public pageChanged(data: PageEvent) {
    this.rowResourceSelection.clear();
		this.setFilterPage(this.pageConfig, data);
		this.getStaffList();
	}

	public sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getStaffList();
	}

  private loadOtherMedicalStaffList() {
    this.isLoading = true;

    this.scheduleMasterWrapperService
      .getOtherMedicalStaffList(this.staffsPageConfig)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: response => {
          this.getStaffTypes();
          this.stafftListData = response?.content ?? [];
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

	public selectAllResourceChange(checked: boolean) {
    this.rowResourceSelection.clear();
		if (!checked) {
			this.selectedResourceList = [];
      this.selectedStaffsCount = 0;

      this.selectedStaffIds.clear();
      this.selectedStaffs.clear();
		} else {
      this.rowResourceSelection.select(...this.staffData);
      
      this.staffData.forEach(item => {
        if(!this.selectedStaffIds.has(item.idUlid)) {
          this.selectedStaffIds.add(item.idUlid);
          this.selectedStaffs.select(item);
        }
      });
      
      this.selectedResourceList = [...this.staffData];
      this.selectedStaffsCount = this.totalItems;
    }
	}
  
  public selectAllUserChange(checked: boolean) {
    this.rowUserSelection.clear();
		if (!checked) {
			this.selectedUserList = [];
		} else {
      this.rowUserSelection.select(...this.resourceData);
      this.selectedUserList = [...this.resourceData];
    }
	}

	private getStaffTypes() {
		this.staffWrapperService
			.getAllStaffType(true)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.staffTypes = response ?? [];

          const otherStaffs = this.staffTypes.filter(row => row.label != StaffTypeEnum.DOCTOR).map(item => item.idInt);

          if (this.pageConfig.q?.filters) {
            this.pageConfig.q.filters.medicalPartyTypes = otherStaffs;
          } else {
            this.pageConfig.q = {
              ...this.pageConfig.q,
              filters: {
                medicalPartyTypes: otherStaffs
              }
            }
          }

          this.getStaffList();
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
					this.staffData = response?.items ?? [];

          this.setRowSelectionFormatter();

          this.rowResourceSelection.clear();

          if(this.resourceAllControl.value) {
            if(this.resourceData.length === 0) {
              this.rowResourceSelection.select(...this.staffData);
            } else {
              this.staffData.forEach(row => {
                if(this.resourceData.length && this.resourceData.find(item => item.idUlid === row.idUlid) || this.selectedStaffIds.has(row.idUlid)) {
                  this.rowResourceSelection.select(row);
                }
              });
            }
            
            this.staffData.forEach(item => {
              if(!this.selectedStaffIds.has(item.idUlid)) {
                this.selectedStaffIds.add(item.idUlid);
                this.selectedStaffs.select(item);
              }
            });
          } else {
            this.staffData.forEach(row => {
              if(this.selectedStaffIds.has(row.idUlid)) this.rowResourceSelection.select(row);
            });
          }
          
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

  private setRowSelectionFormatter() {
		this.rowSelectionFormatter = {
			disabled: (rowData: StaffListViewModel) => {
				return this.stafftListData.findIndex(row => row.staff_uuid === rowData.idUlid) > -1;
			}
		};
	}

	rowResourceSelectionChanged(data: StaffListViewModel[]) {
    if(data.length === 0) {
      this.selectedStaffsCount = 0;
    } else {
      const difference = Math.abs(this.rowResourceSelection.selected.length - data.length);
      this.selectedStaffsCount = (this.rowResourceSelection.selected.length < data.length) ? this.selectedStaffsCount + difference : this.selectedStaffsCount - difference;
    }

    this.rowResourceSelection.selected.forEach(row => {
      if(this.selectedStaffIds.has(row.idUlid)) {
        this.selectedStaffIds.delete(row.idUlid);
        this.selectedStaffs.deselect(row);
      }
    });

		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);
		this.selectedResourceList = data;

    data.forEach(item => {
      if(!this.selectedStaffIds.has(item.idUlid)) {
        this.selectedStaffIds.add(item.idUlid);
        
        this.selectedStaffs.select(item);
      }
    });
    this.resourceAllControl.setValue(this.selectedResourceList.length === this.totalItems);
	}

	rowUserSelectionChanged(data: StaffListViewModel[]) {
		this.rowUserSelection.clear();
		this.rowUserSelection.select(...data);
		this.selectedUserList = data;

    this.userAllControl.setValue(this.selectedUserList.length === this.resourceData.length);
	}

	moveResources() {
    if(this.resourceAllControl.value) {
      this.selectAllLoading = true;

      const allDataPageConfig = cloneDeep(this.pageConfig);

      allDataPageConfig.page = 1;
      allDataPageConfig.q.pageSize = this.totalItems;

      this.staffWrapperService.getOrganizationStaffs(this.companyDetails?.idUlid as string, allDataPageConfig)
        .pipe(this.pickFirstOrUntil())
        .pipe(
          tap({
            subscribe: () => (this.selectAllLoading = true),
            finalize: () => (this.selectAllLoading = false)
          })
        )
        .subscribe({
          next: response => {
            const staffData = response?.items ?? [];
            
            this.resourceData = removeDuplicate([...this.resourceData, ...staffData], "idUlid");
          },
          error: err => this.utilityService.displayErrorSnackbar(err)
        });
    } else {
      this.resourceData = this.selectedStaffs.selected;
    }
	}

	moveUser() {
    if(this.selectedUserList.length === this.resourceData.length) {
      this.rowResourceSelection.clear();
      this.resourceData = [];
      this.selectedStaffsCount = 0;
    } else {
      for (const index in this.selectedUserList) {
        let selectedUser = this.selectedUserList[index];
        const removeUserIndex = this.resourceData.findIndex(ele => ele.idUlid === selectedUser.idUlid);
        if (removeUserIndex != -1) {
          this.rowResourceSelection.deselect(this.resourceData[removeUserIndex]);
          this.selectedStaffs.deselect(this.resourceData[removeUserIndex]);
          this.resourceData.splice(removeUserIndex, 1);
          
          this.selectedStaffIds.delete(selectedUser.idUlid);
          --this.selectedStaffsCount;
        }
      }
    }

    if(this.totalItems > this.selectedResourceList.length) this.resourceAllControl.setValue(false);

		this.selectedUserList = [];
		this.rowUserSelection.clear();
    this.userAllControl.setValue(false);
    this.selectedResourceList = [...this.rowResourceSelection.selected];
	}

	onCreateUser() {
    this.isSaving = true;

    const mappedPayload = this.resourceData.map(row => ScheduleMasterCreateOtherStaffsPayload.mapFromViewModel(row));

    this.scheduleMasterWrapperService.addOtherStaffs(mappedPayload)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => this.isSaving = false)
      )
      .subscribe({
        next: res => {
          const successMessage = this.translocoService.translate("staff_added_successfully", {}, "scheduleMaster");
					this.utilityService.showSnackBarCloseLabel(successMessage);
          this.matDialogRef.close();
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      })
	}
}