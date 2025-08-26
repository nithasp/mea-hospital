import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from '@shared/models/interfaces/computed/IFilter';
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { BaseComponent } from '@shared/components/base/base.component';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { FilterEnum } from "@shared/enums/filter.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { Router } from '@angular/router';
import { OpdPharmacyWrapperService } from '@shared/services/local-services/wrapper/opd-pharmacy-wrapper.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { ITableColumn, ITableRowClassFormatter } from '@ui/tables/generic-table/model/generic-table.model';
import { PatientOrderViewModel } from '@shared/models/view/patient-order.view';
import { Observable, finalize, merge } from 'rxjs';
import { setNullIfEmpty } from '@shared/functions/utility.functions';
import { FormControl } from '@angular/forms';
import { formatDateTime, getCurrentLocalDateTime } from "@shared/functions/date.functions";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from '@shared/constants/date-time';
import { OPDPharmacyStateService } from '../../../../../shared/services/local-services/state/opd-pharmacy-state.service';
import { IPatientOrderOutlet } from '@shared/models/interfaces/http/IPatientOrderOutlet';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';
import { OPDPharmacyStatusEnum } from '@shared/enums/phamracy-opd.enum';
import { NurseStationJavaViewModel } from '@shared/models/view/nurse-station.view';

@Component({
  selector: 'app-patient-list',
  templateUrl: './patient-list.component.html',
  styleUrls: ['./patient-list.component.scss']
})
export class PatientListComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input() visitNumber: number;

  public columns: ITableColumn<PatientOrderViewModel>[] = [];
  public patientOrderList: PatientOrderViewModel[] = [];
  itemStatusOptions: Array<AutoCompleteOption<string>> = [];
  pharmacyStatusList: Array<AutoCompleteOption<IEnumData>> = [];
  filterConfig: Array<IFilterConfig> = [];
  sessionFilterData: IFilterData;
  isFilterEmpty: boolean = true;
  listingTileEnum = ListingTileEnum;
  pageConfig: any = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE,
    sort_on: "order_date",
    sort_as: "desc",
    search_text: "",
    search_in: "",
    status: []
  };
  public totalItems: number;
  public pageNumber: number;
  public isLoading: boolean = false;
  public dateControl: FormControl<string> = new FormControl();
  public statusControl: FormControl<string> = new FormControl();
  public orderDesc: boolean = true;
  public rowClassFormatter: ITableRowClassFormatter;
  public selectedVisitId?: string | null;
  public patientUUID: string;
  public outletId: number;
  public visitOutletObservable$: Observable<PatientOrderViewModel | NurseStationJavaViewModel | null>;

  constructor(
    private router: Router,
    private translocoService: TranslocoService,
    private utilityService: UtilityService,
    private opdPharmacyWrapperService: OpdPharmacyWrapperService,
    private opdPharmacyStateService: OPDPharmacyStateService,
    private sharedWrapperService: SharedWrapperService
  ) {
    super();
  }

  ngOnInit() {
    this.dateControl.setValue(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
    this.setDefaultPageV2(this.pageConfig);
    this.getEnumData();
    this.getFilterConfig();
    this.checkForPreviousFilters();

    this.visitOutletObservable$ = merge(
      this.opdPharmacyStateService._currentOPDVisit$,
      this.opdPharmacyStateService._currentOutletInfo$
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

    this.statusControl.setValue(this.itemStatusOptions[0].id);
    
    
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.setTableConfig();
    }, TABLE_LOAD_DELAY);
  }

  public onPharmacyStatusChanges(data: AutoCompleteOption<any>) {
    if(data?.id){
      const selectedStatusList: number[] = [];
      switch (data.id) {
        case "verify":
          this.pharmacyStatusList.forEach(item => {
            if (item.value === OPDPharmacyStatusEnum.VERIFY) {
              selectedStatusList.push(item.id);
            }
          });
          break;

        case "prepare_and_dispense":
          this.pharmacyStatusList.forEach(item => {
            if (item.value === OPDPharmacyStatusEnum.DISPENSE) {
              selectedStatusList.push(item.id);
            }
          });
          break;

        case "complete":
          this.pharmacyStatusList.forEach(item => {
            if (item.value === OPDPharmacyStatusEnum.COMPLETED) {
              selectedStatusList.push(item.id);
            }
          });
          break;

        default:
          break;
        }
        this.pageConfig.status = selectedStatusList;
        this.opdPharmacyStateService.setStatusIds(this.pageConfig.status);
        this.opdPharmacyStateService.setCurrentOPDVisit(null);
        this.loadPatientOrderList();
    }else {
      this.pageConfig.status = [];
      this.opdPharmacyStateService.setStatusIds(this.pageConfig.status);
      this.opdPharmacyStateService.setCurrentOPDVisit(null);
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
          this.pageConfig.date = formatDateTime(this.dateControl.value, DAYJS_DATE_FORMAT);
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
              id: "visit_id",
              displayValue$: this.translocoService.selectTranslate("vn", {}, "pharmacy"),
              value: "visit_id"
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
        columnLabel: this.translocoService.selectTranslate("vn", {}, "pharmacy"),
        valueFieldPath: ["visit_id"],
        fieldId: "visit_no",
        width: "40px",
        sortable: true
      },
      {
        columnLabel: this.translocoService.selectTranslate("patient_id", {}, "pharmacy"),
        valueFieldPath: ["patient_id"],
        fieldId: "patient_id",
        width: "40px"
      },
      {
        columnLabel: this.translocoService.selectTranslate("patient_name", {}, "pharmacy"),
        valueFieldPath: ["patient_name"],
        fieldId: "patient_name",
        width: "120px"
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

  public getEnumData() {
    this.sharedWrapperService
      .getEnumType({ enum_type: EnumTypesApiEnum.OPD_PHARMACY_PATIENT_ORDER_ITEM_STATUS })
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: res => {
          this.pharmacyStatusList = res ?? [];
          this.onPharmacyStatusChanges(this.itemStatusOptions[0]);
        }
      });
  }

  public pageChanged(data: PageEvent) {
    this.setFilterPageV2(this.pageConfig, data);
    this.opdPharmacyStateService.setCurrentOutletInfo(null);
    this.opdPharmacyStateService.setCurrentOPDVisit(null);
    this.loadPatientOrderList();
  }

  public sortChanged(data: Sort) {
    this.setSortFieldsV2(this.pageConfig, data);
    this.opdPharmacyStateService.setCurrentOutletInfo(null);
    this.opdPharmacyStateService.setCurrentOPDVisit(null);
    this.loadPatientOrderList();
  }

  public onClearOrderList(value: any) {
    this.isFilterEmpty = value;

    if (value) {
      
      this.pageConfig.search_text = "";
      this.pageConfig.sort_as = "desc";
      this.orderDesc = true;
      this.dateControl.setValue(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
      this.statusControl.setValue(this.itemStatusOptions[0].id);
      this.pageConfig.date = getCurrentLocalDateTime(DAYJS_DATE_FORMAT);
      this.onPharmacyStatusChanges(this.itemStatusOptions[0]);
    }
  }

  public onSortClicked(data: any) {

    this.orderDesc = !this.orderDesc;
    this.pageConfig.sort_as = this.orderDesc ? "desc" : "asc";
    this.loadPatientOrderList();
  }

  public loadPatientOrderList() {
    if(!this.pageConfig.outlet_id){
      return
    }
    this.isLoading = true;
    this.unsubscribeSubscriptionList();
		this.subscriptionList = this.opdPharmacyWrapperService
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
					this.isLoading = false;
          this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
        }
      });
  }

  public rowClicked(row: { index: number, rowData: PatientOrderViewModel }) {
    this.opdPharmacyStateService.setCurrentOPDVisit(row.rowData);
  }

  private setRowClassFormatted() {
    this.rowClassFormatter = {
      "!bg-primary-100 !border-2 !border-primary-default": (data: PatientOrderViewModel, index) => {
        return data.visit_uuid === this.selectedVisitId;
      },
      "cursor-pointer": () => true
    };
  }
}
