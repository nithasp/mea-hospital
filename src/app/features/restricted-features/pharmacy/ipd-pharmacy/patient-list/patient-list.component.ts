import { Component, Input, TemplateRef, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DAYJS_DATE_FORMAT } from '@shared/constants/date-time';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { FilterEnum } from '@shared/enums/filter.enum';
import { ListingTileEnum } from '@shared/enums/listing-tile.enum';
import { IPDPharmacyStatusEnum } from '@shared/enums/phamracy-ipd.enum';
import { formatDateTime, hasFilterDataInSessionStorage, setNullIfEmpty } from '@shared/functions';
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from '@shared/models/interfaces/computed/IFilter';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { IWardFilters } from '@shared/models/interfaces/http/IWardSetupWard';
import { PatientOrderViewModel } from '@shared/models/view/patient-order.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { IPDPharmacyWrapperService } from '@shared/services/local-services/wrapper/ipd-pharmacy-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { ITableColumn, ITableRowClassFormatter } from '@ui/tables/generic-table/model/generic-table.model';
import { Observable, finalize, merge } from 'rxjs';
import { GenerateOrderDialogComponent } from '../generate-order-dialog/generate-order-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { IPDPharmacyPatientOrderViewModel } from '@shared/models/view/ipd.pharmacy.orderlist.view';
import { IPDPharmacyStateService } from '@shared/services/local-services/state/ipd-pharmacy-state.service';
import { NurseStationJavaViewModel } from '@shared/models/view/nurse-station.view';

@Component({
  selector: 'app-patient-list',
  templateUrl: './patient-list.component.html',
  styleUrls: ['./patient-list.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "pharmacy" }]
})
export class PatientListComponent extends BaseComponent {

  @Input() visitNumber: number;
  @ViewChild("contTemplate") contTemplate!: TemplateRef<any>;
  filterConfig: Array<IFilterConfig> = [];

  sessionFilterData: IFilterData;
  listingTileEnum = ListingTileEnum;
  public columns: ITableColumn<IPDPharmacyPatientOrderViewModel>[] = [];;
  public patientOrderList: IPDPharmacyPatientOrderViewModel[] = [];
  public itemStatusOptions: Array<AutoCompleteOption<string>> = [];
  public pharmacyStatusList: Array<AutoCompleteOption<IEnumData>> = [];
  public isFilterEmpty: boolean = true;
  public currentWard: any;
  public pageConfig: any = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE,
    sort_on: "order_date",
    sort_as: "desc",
    search_text: "",
    search_in: "",
    ward_id:"",
  };
  public totalItems: number;
  public pageNumber: number;
  public isLoading: boolean = false;
  public dateControl: FormControl<string> = new FormControl();
  public wardControl: FormControl<number> = new FormControl();
  public orderDesc: boolean = true;
  public rowClassFormatter: ITableRowClassFormatter;
  public selectedVisitId?: string | null;
  public patientUUID: string;
  public outletId: number;
  public visitOutletObservable$: Observable<IPDPharmacyPatientOrderViewModel | NurseStationJavaViewModel | null>;
  public wardSelectedPageConfig: IWardFilters = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE,
  }
  ward_id: any;
colDef: any;
  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
    private ipdPharmacyWrapperService: IPDPharmacyWrapperService,
    private ipdPharmacyStateService: IPDPharmacyStateService,
    private sharedWrapperService: SharedWrapperService,
    private matDialog: MatDialog,
  ) {
    super();
  }

  ngOnInit() {
    this.setDefaultPageV2(this.pageConfig);
    this.getEnumData();
    this.getFilterConfig();
    this.checkForPreviousFilters();

    this.visitOutletObservable$ = merge(
      this.ipdPharmacyStateService._currentIPDVisit$,
      this.ipdPharmacyStateService._currentOutletInfo$
    );
    this.visitOutletListener();
    this.itemStatusOptions = [{
      id: 'verify',
      value: 'verify',
      displayValue$: this.translocoService.selectTranslate("verify", {}, "pharmacy"),
      data: 'pharmacy_status'
    },
    {
      id: 'prepare_and_dispense',
      value: 'prepare_and_dispense',
      displayValue$: this.translocoService.selectTranslate("prepare_and_dispense", {}, "pharmacy"),
      data: 'pharmacy_status'
    },
    {
      id: 'complete',
      value: 'complete',
      displayValue$: this.translocoService.selectTranslate("complete", {}, "pharmacy"),
      data: 'pharmacy_status'
    }

    ]
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.setTableConfig();
    }, TABLE_LOAD_DELAY);
  }
public onWardChanges(data: AutoCompleteOption<any>){
  this.wardControl.patchValue(data?.id);
  this.currentWard=data.value;
  this.ward_id=data.id;   
  this.wardSelectedPageConfig.ward_id=data?.id;
  this.pageConfig.ward_id =data.id;
  this.ipdPharmacyStateService.setCurrentIPDVisit(null);
  this.loadPatientOrderList();
  
}

  public onPharmacyStatusChanges(data: AutoCompleteOption<any>) {
    if(data?.id){ 
      this.currentWard=data.value;
      this.ward_id=data.id;    
      const selectedStatusList: number[] = [];
      switch (data.id) {
        case "verify":
          this.pharmacyStatusList.forEach(item => {
            if (item.value === IPDPharmacyStatusEnum.VERIFY) {
              selectedStatusList.push(item.id);
            }
          });
          break;
  
        case "prepare_and_dispense":
          this.pharmacyStatusList.forEach(item => {
            if (item.value === IPDPharmacyStatusEnum.DISPENSE) {
              selectedStatusList.push(item.id);
            }
          });
          break;
  
        case "complete":
          this.pharmacyStatusList.forEach(item => {
            if (item.value === IPDPharmacyStatusEnum.COMPLETED) {
              selectedStatusList.push(item.id);
            }
          });
          break;
  
        default:
          break;
        }
        this.pageConfig.status = selectedStatusList;
        this.ipdPharmacyStateService.setCurrentIPDVisit(null);
        this.loadPatientOrderList();
    }else {
      this.pageConfig.status = [];
      this.ipdPharmacyStateService.setCurrentIPDVisit(null);
      this.loadPatientOrderList();
    }
  }

  private visitOutletListener() {
    this.visitOutletObservable$.pipe(this.pickUntil()).subscribe((res: any) => {
      if (res) {
        if (res?.visit_id) {
          this.selectedVisitId = res?.visit_uuid;
          this.patientUUID = res?.patient_uuid;
        }

        if (!res?.visit_id && res?.id) {
          this.outletId = res?.station_id;
        }
        this.pageConfig.outlet_id = this.outletId;
        this.setRowClassFormatted();
        if (this.pageConfig.outlet_id) {
          this.loadPatientOrderList();
        }
      } else {
        this.selectedVisitId = null;
        this.patientUUID = '';
        this.setRowClassFormatted();
      }
    })
  }

  getFilterConfig() {
    this.filterConfig = [
      {
        name: FilterEnum.GROUP_SELECT_SEARCH1,
        type: "group_select_search",
        isGroupControl: true,
        config: {
          isMultiple: true,
          inputType: "text",
          items: [
            {
              id: "patient_name",
              displayValue$: this.translocoService.selectTranslate("patient_name", {}, "pharmacy"),
              value: "patient_name"
            },
            {
              id: "patient_id",
              displayValue$: this.translocoService.selectTranslate("patient_id", {}, "pharmacy"),
              value: "patient_id"
            },
            {
              id: "admission_number",
              displayValue$: this.translocoService.selectTranslate("an", {}, "pharmacy"),
              value: "admission_number"
            }
          ]
        } as IFilterGroupSelectSearchConfig
      }
    ];
  }

  protected onDateChanges(data?: any): void {

    const date = formatDateTime(this.dateControl.value, DAYJS_DATE_FORMAT);
    this.pageConfig.date = date;
    this.loadPatientOrderList();
  }

  checkForPreviousFilters() {
    const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.SOCIAL_WORK_COMMUNITY_REPORT_COMMUNITY_HEALTH);
    if (filterData && filterData.data) {
      this.sessionFilterData = filterData.data;
      this.isFilterEmpty = filterData.isFilterEmpty;
    } else if (this.pageConfig.outlet_id) {
      this.loadPatientOrderList();
    }

  }

  handleFilters(filterData: IFilterData) {
    let keyword = filterData.groupSelectSearch1.searchText;
    let selectedItemId = filterData.groupSelectSearch1.selectedItemIds?.toString();
    keyword = setNullIfEmpty(keyword as string);

    this.pageConfig = {
      ...this.pageConfig,
      search_text: keyword ?? "",
      search_in: selectedItemId ?? ""
    };

    this.handlePageOnFiltersChange(this.pageConfig);
    this.loadPatientOrderList();
  }

  private setTableConfig() {
    this.columns = [
      {
        columnLabel: this.translocoService.selectTranslate("ward", {}, "pharmacy"),
        fieldId: "ward",
        valueFieldPath: ["ward", 'ward_name'],
        width: "40px",
        class: (rowData: any, colDef): string => {
          if (rowData && rowData !== undefined) {
            return rowData.is_stats_present === 1 ? '!text-warn-default': '';
          }
          return '';
        }
      },
      {
        columnLabel: this.translocoService.selectTranslate("an", {}, "pharmacy"),
        valueFieldPath: ["admission_number"],
        fieldId: "admission_number",
        width: "40px",
        class: (rowData: any, colDef): string => {
          if (rowData && rowData !== undefined) {
            return rowData.is_stats_present === 1 ? '!text-warn-default': '';
          }
          return '';
        }
      },
      {
        columnLabel: this.translocoService.selectTranslate("patient_id", {}, "pharmacy"),
        valueFieldPath: ["patient_id"],
        fieldId: "patient_id",
        width: "40px",
        class: (rowData: any, colDef): string => {
          if (rowData && rowData !== undefined) {
            return rowData.is_stats_present === 1 ? '!text-warn-default': '';
          }
          return '';
        }
      },
      {
        columnLabel: this.translocoService.selectTranslate("cont", {}, "pharmacy"),
        fieldId: "generated_orders",
        width: "10px"
      },
      {
        columnLabel: this.translocoService.selectTranslate("patient_name", {}, "pharmacy"),
        valueFieldPath: ["patient_name"],
        fieldId: "patient_name",
        width: "120px",
        class: (rowData: any, colDef): string => {
          if (rowData && rowData !== undefined) {
            return rowData.is_stats_present === 1 ? '!text-warn-default': '';
          }
          return '';
        }
      },
      {
        columnLabel: this.translocoService.selectTranslate("primary_doctor", {}, "pharmacy"),
        valueFieldPath: ["doctor_name"],
        fieldId: "doctor_name",
        width: "120px"
      }
    ];
    

    this.setRowClassFormatted();
  }




  public wardListApi = (pageConfig: IWardFilters |any) => {
		return this.ipdPharmacyWrapperService.getAllWardForAutoComplete(pageConfig).pipe();
	}


  public getEnumData() {
    this.sharedWrapperService
      .getEnumType({ enum_type: EnumTypesApiEnum.IPD_PHARMACY_PATIENT_ORDER_ITEM_STATUS })
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: res => {
          this.pharmacyStatusList = res ?? [];
        }
      });
  }

  public pageChanged(data: PageEvent) {
    this.setFilterPageV2(this.pageConfig, data);
    this.ipdPharmacyStateService.setCurrentOutletInfo(null);
    this.ipdPharmacyStateService.setCurrentIPDVisit(null);
    this.loadPatientOrderList();
  }

  public sortChanged(data: Sort) {
    this.setSortFieldsV2(this.pageConfig, data);
    this.ipdPharmacyStateService.setCurrentOutletInfo(null);
    this.ipdPharmacyStateService.setCurrentIPDVisit(null);
    this.loadPatientOrderList();
  }

  public onClearOrderList(value: any) {
    this.isFilterEmpty = value;

    if (value) {
      delete this.pageConfig.status;
      delete this.pageConfig.date;
      this.pageConfig.search_text = "";
      this.pageConfig.sort_as = "desc";
      this.dateControl.reset();
      this.wardControl.reset();
      this.orderDesc = true;
      this.loadPatientOrderList();
    }
  }

  public onSortClicked(data: any) {

    this.orderDesc = !this.orderDesc;
    this.pageConfig.sort_as = this.orderDesc ? "desc" : "asc";
    this.loadPatientOrderList();
  }

  public loadPatientOrderList() {
     this.isLoading = true;
     this.ipdPharmacyWrapperService
    .getAllPatientOrderList(this.pageConfig)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
       )
      .subscribe({
        next: res => {
          this.patientOrderList = res.content || [];
          this.totalItems = res?.total_elements ?? 0;
        },
        error: err => {
          this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
        }
      });
  }

  public rowClicked(row: { index: number, rowData: IPDPharmacyPatientOrderViewModel }) {
    console.log(row.rowData)
    this.ipdPharmacyStateService.setCurrentIPDVisit(row.rowData);
    this.selectedVisitId = row.rowData.admission_number;
  }
  public openGenerateOrder() {
		const dialogRef = this.matDialog.open(GenerateOrderDialogComponent, {
			data: {
      currentWard: this.currentWard,
      ward_id:this.ward_id,
			}
		});
  
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res) => {
          if(res){
            const currentIpd =this.ipdPharmacyStateService.currentIPDVisit;
            this.ipdPharmacyStateService.setCurrentIPDVisit(null);
            this.ipdPharmacyStateService.setCurrentIPDVisit(currentIpd);
          }
				}
			});
	}

  getIconClass(generatedOrders: string): string {
    switch (generatedOrders) {
      case 'noGeneratedOrders':
        return 'text-gray-300 opacity-50';
      case 'partialGeneratedOrders':
        return 'text-yellow-500';
      case 'allGeneratedOrders':
        return 'text-cyan-500';
      default:
        return '';
    }
  }
  

  private setRowClassFormatted() {
    this.rowClassFormatter = {
      "!bg-primary-100 !border-2 !border-primary-default": (data: IPDPharmacyPatientOrderViewModel, index) => {
        return data.admission_number === this.selectedVisitId;
      },
      "cursor-pointer": () => true
    };
  }


}
