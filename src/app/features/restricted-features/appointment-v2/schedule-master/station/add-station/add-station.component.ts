import { AfterViewInit, Component, Inject, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { SelectionModel } from "@angular/cdk/collections";
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE, DEBOUNCE_TIME, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { StaffTypeEnum } from '@shared/enums/staff-type.enum';
import { removeDuplicate } from '@shared/functions';
import { IPageableData } from '@shared/models/interfaces/base/IBase';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { IMasterData } from '@shared/models/interfaces/base/IMasterData';
import { ScheduleMasterCreateOtherStaffsPayload } from '@shared/models/payload/schedule-master-create-other-staffs.payload';
import { CompanyViewModel } from '@shared/models/view/company.view';
import { NurseStationViewModel } from '@shared/models/view/nurse-station.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { ScheduleMasterWrapperService } from '@shared/services/local-services/wrapper/schedule-master-wrapper.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { GenericTableComponent } from '@ui/tables/generic-table/generic-table.component';
import { ITableColumn, ITableRowSelectionFormatter } from '@ui/tables/generic-table/model/generic-table.model';
import { cloneDeep } from 'lodash';
import { Observable, switchMap, EMPTY, debounceTime, takeUntil, finalize, tap, skip } from 'rxjs';
import { AddStaffComponent } from '../../staff/add-staff/add-staff.component';
import { FacilityResourceTypesEnum } from '@shared/enums/facility-resource-types.enum';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { NurseStationWrapperService } from '@shared/services/local-services/wrapper/nurse-station-wrapper.service';
import { ScheduleMasterCreateStationPayload } from '@shared/models/payload/schedule-master-create-station.payload';
import { IScheduleMasterStationFilters } from '@shared/models/interfaces/filters/IScheduleMasterStationFilters';
import { ScheduleMasterStationViewModal } from '@shared/models/view/scheduled-master-station.view';

@Component({
  selector: 'app-add-station',
  templateUrl: './add-station.component.html',
  styleUrls: ['./add-station.component.scss']
})
export class AddStationComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("GenericTableComponent") genericTableComponent?: GenericTableComponent;

	public isLoading = false;
	public isSaving = false;
	public isUserLoading = false;
	public selectAllLoading = false;
	private companyDetails?: CompanyViewModel;
	public columns: ITableColumn<NurseStationViewModel>[] = [];
  public nurseStationData: NurseStationViewModel[] = [];

	totalItems$: Observable<number>;
	public totalItems: number = 0;
	public resourceAllControl = new FormControl<boolean>(false);
	public userAllControl = new FormControl<boolean>(false);
	public searchResourceString = new FormControl<string>("");
	public searchUserString = new FormControl<string>("");
	public rowResourceSelection: SelectionModel<NurseStationViewModel> = new SelectionModel<NurseStationViewModel>(true, [], false, (o1, o2) => o1.idUlid === o2.idUlid);
	public rowUserSelection: SelectionModel<NurseStationViewModel> = new SelectionModel<NurseStationViewModel>(true, [], false, (o1, o2) => o1.idUlid === o2.idUlid);
	public selectedResourceList: NurseStationViewModel[] = [];
	public selectedUserList: NurseStationViewModel[] = [];

	public resourceData: NurseStationViewModel[] = [];
  public searchResourceData:NurseStationViewModel[] = [];
	public userData: NurseStationViewModel[] = [];
	public staffTypes: IMasterData[] | undefined;

  // Note: since the pagination is on server side, this is used to maintain the selected items count
  public selectedStaffsCount: number = 0;

  // Note: below two variables to retain row selection after server side pagination
  private selectedStaffIds: Set<string> = new Set();
  private selectedStaffs: SelectionModel<NurseStationViewModel> = new SelectionModel<NurseStationViewModel>(true, [], false, (o1, o2) => o1.idUlid === o2.idUlid);

  public rowSelectionFormatter: ITableRowSelectionFormatter = {};
  public stationPageConfig: IScheduleMasterStationFilters = {
    page_no: 1,
    page_size: 2000,
  };
  public stationListData: ScheduleMasterStationViewModal[] = [];

	public pageConfig: ICommonFilters = {
		q: {
			filters: { status: true },
			pageSize: DEFAULT_PAGE_SIZE,
			searches: {
				title: null,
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

	constructor(
		private matDialogRef: MatDialogRef<AddStaffComponent>,
		private companyWrapperService: CompanyWrapperService,
		private staffWrapperService: StaffWrapperService,
    private scheduleMasterWrapperService: ScheduleMasterWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
    private masterDataService: MasterDataService,
    private nurseStationWrapperService: NurseStationWrapperService,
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
    this.loadStationList();
		this.searchValueChanges();
    this.searchLocalString();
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
					this.pageConfig.q.searches.title = searchStr?.trim();
				}
        this.pageConfig.page = 1;
        this.getStationList();
			}
		});
	}

  private searchLocalString(){
    this.searchUserString.valueChanges.pipe(debounceTime(DEBOUNCE_TIME), takeUntil(this.unsubscribe$)).subscribe({
      next: searchStr => {
        if(searchStr){
          const searchData:NurseStationViewModel[] = [];
        this.resourceData.forEach(item => {
            if(item.nurseStationName.toLowerCase().includes(searchStr.toLowerCase())){
              searchData.push(item);
            }
          });
          this.searchResourceData = searchData;
        }
        else {
          this.searchResourceData = this.resourceData;
        }
      }
    })
  }

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("station_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["nurseStationName"],
				fieldId: "fullName",
				pinned: "left",
				sortable: true
			}
		];
	}

	public pageChanged(data: PageEvent) {
    this.rowResourceSelection.clear();
		this.setFilterPage(this.pageConfig, data);
    this.getStationList();
	}

	public sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
    this.getStationList();
	}

  public loadStationList() {
    this.isLoading = true;

    this.scheduleMasterWrapperService
      .getStationList(this.stationPageConfig)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: response => {
          this.stationListData = response?.content ?? [];
          this.getStationList();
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
      this.rowResourceSelection.select(...this.nurseStationData);
      
      this.selectedStaffs.clear();
      this.nurseStationData.forEach(item => {
        if(!this.selectedStaffIds.has(item.idUlid)) {
          this.selectedStaffIds.add(item.idUlid);
          this.selectedStaffs.select(item);
        }
      });
      
      this.selectedResourceList = [...this.nurseStationData];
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

  public getStationList(){
    this.unsubscribeSubscriptionList();
    this.subscriptionList = this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(
				tap(response => {
					const nurseStationId = response.items.filter(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)[0].idInt;
					this.pageConfig.q.filters = {
						...this.pageConfig.q.filters,
						facilityResourceType: nurseStationId as number
					};
					this.totalItems$ = this.masterDataService
						.getFacilityResourceCount(this.pageConfig)
						.pipe(tap(count => (this.totalItems = count)));
				}),
				switchMap(response => {
					return this.nurseStationWrapperService.getAllNurseStations(this.pageConfig);
				})
			)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: nurseStationData => {
					this.nurseStationData = nurseStationData.items ?? [];

          this.setRowSelectionFormatter();
          
          this.rowResourceSelection.clear();

          if(this.resourceAllControl.value) {
            if(this.resourceData.length === 0) {
              this.rowResourceSelection.select(...this.nurseStationData);
            } else {
              this.nurseStationData.forEach(row => {
                if(this.resourceData.length && this.resourceData.find(item => item.idUlid === row.idUlid) || this.selectedStaffIds.has(row.idUlid)) {
                  this.rowResourceSelection.select(row);
                }
              });
            }
            
            this.nurseStationData.forEach(item => {
              if(!this.selectedStaffIds.has(item.idUlid)) {
                this.selectedStaffIds.add(item.idUlid);
                this.selectedStaffs.select(item);
              }
            });
          } else {
            this.nurseStationData.forEach(row => {
              if(this.selectedStaffIds.has(row.idUlid)) this.rowResourceSelection.select(row);
            });
          }
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
  }

  private setRowSelectionFormatter() {
		this.rowSelectionFormatter = {
			disabled: (rowData: NurseStationViewModel) => {
				return this.stationListData.findIndex(row => row.station_uuid === rowData.idUlid) > -1;
			}
		};
	}

	rowResourceSelectionChanged(data: NurseStationViewModel[]) {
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

	rowUserSelectionChanged(data: NurseStationViewModel[]) {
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


    this.nurseStationWrapperService.getAllNurseStations(allDataPageConfig)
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
            this.searchResourceData = this.resourceData;
          },
          error: err => this.utilityService.displayErrorSnackbar(err)
        });
    } else {
      this.resourceData = this.selectedStaffs.selected;
      this.searchResourceData = this.resourceData;
    }
	}

	moveUser() {
    if(this.selectedUserList.length === this.resourceData.length) {
      this.rowResourceSelection.clear();
      this.selectedStaffs.clear();
      this.resourceData = []
      this.searchResourceData = this.resourceData;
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
    
    const mappedPayload = this.resourceData.map(row => ScheduleMasterCreateStationPayload.mapFromViewModel(row));

    this.scheduleMasterWrapperService.addStation(mappedPayload)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => this.isSaving = false)
      )
      .subscribe({
        next: res => {
          const successMessage = this.translocoService.translate("station_added_successfully", {}, "scheduleMaster");
					this.utilityService.showSnackBarCloseLabel(successMessage);
          this.matDialogRef.close();
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      })
	}
}

