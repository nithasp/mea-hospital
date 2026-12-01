import { finalize } from 'rxjs';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { IEnumData } from '@shared/models/interfaces/http/IEnumData';

import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { getDefaultErrorHandlerConfig, hasFilterDataInSessionStorage } from "@shared/functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IWardFilters, IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";
import { WardSetupBedViewModel } from "@shared/models/view/ward-setup-bed.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { AddBookedBedComponent } from "../add-booked-bed/add-booked-bed.component";
import { ActivatedRoute } from "@angular/router";
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { FormControl } from '@angular/forms';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { BedOccupancyEnum } from '@shared/enums/admit-request.enum';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IRoomType } from '@shared/models/interfaces/http/IRoomType';

@Component({
	selector: "app-book-bed-list",
	templateUrl: "./book-bed-list.component.html",
	styleUrls: ["./book-bed-list.component.scss"]
})
export class BookBedListComponent extends BaseComponent implements OnInit {

  @Input() isEdit: boolean;
  @Input() bookedBedIds: number[];
  @Input() wardIds: number[];
  @Input() selectedRoomIds: number[] =[];
  @Input() selectedWardIds: number[] =[];
  @Output() reloadAdmitRequest: EventEmitter<boolean> = new EventEmitter<boolean>();

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.ADMISSION_CENTER_PENDING_ADMIT_REQUEST);

  public filterConfig: Array<IFilterConfig> = [];
  public sessionFilterData: IFilterData;
  public isFilterEmpty: boolean = true;
  public listingTileEnum = ListingTileEnum;
  public bedList:WardSetupBedViewModel[] = [];
  public isLoading: boolean;
  public totalItems: number;
  public pageNumber: number;
  public columns: ITableColumn<WardSetupBedViewModel>[] = [];
  public pageConfig: IWardFilters |any = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE,
  };
  public wardSelectedPageConfig: IWardFilters = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE,
  };
  public statusEnum = StatusEnum;
  public wardControl = new FormControl<number[] | null>(null);
  public roomTypeControl = new FormControl<number[] | null>(null);

	public bedStatus: Map<string, string> = new Map(
		Object.entries({
			Vacant: "primary",
			Hold: "purple",
			Occupied: "danger",
			"Discharge Process": "cyan"
		})
	);
  public admitRequestId: number;
  public catalogChips: IChipSet[] |any = [];
  public bedStatusEnum = BedOccupancyEnum;
  public selectedStatus = new Set();

	constructor(
		private translocoService: TranslocoService,
		private wardSetupServices: WardSetupWrapperService,
    private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		public dialog: MatDialog,
    public activatedRoute: ActivatedRoute,
    private _cdr: ChangeDetectorRef,
	) {
		super();
	}

	ngOnInit(): void {
		this.setFilterConfig();
		if (this.bookedBedIds.length > 0) {
			this.pageConfig.selected_id = this.bookedBedIds.toString();
		}
    this.roomTypeControl.setValue(this.selectedRoomIds);
    this.wardControl.setValue(this.selectedWardIds);
    this.activatedRoute.params.subscribe(params => {
      this.admitRequestId = params['admitId'];
    });
	this.getEnumData();
	}

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "bed_no",
							displayValue$: this.translocoService.selectTranslate("bed_no", {}, "admissionCenter"),
							value: "bed_no"
						},
						{
							id: "room_number",
							displayValue$: this.translocoService.selectTranslate("room_no", {}, "admissionCenter"),
							value: "room_number"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
      this.pageConfig.room_types = this.selectedRoomIds;
      this.pageConfig.ward_ids = this.selectedWardIds;
			this.loadBedList();
		}, TABLE_LOAD_DELAY);
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadBedList();
	}
	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadBedList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("hospital", {}, "admissionCenter"),

				valueFieldPath: ["hospital"],
				fieldId: "code_id",
				sortable: true,
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("building", {}, "admissionCenter"),
				valueFieldPath: ["building"],
				fieldId: "building",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("floor", {}, "admissionCenter"),
				valueFieldPath: ["room_info", "ward", "floor_name"],
				fieldId: "floor",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "admissionCenter"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("nurse_station", {}, "admissionCenter"),
				valueFieldPath: ["station_name"],
				fieldId: "station_name",
				width: "10%",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("ward_name", {}, "admissionCenter"),
				valueFieldPath: ["room_info", "ward", "ward_name"],
				fieldId: "start_date_input",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("room_no", {}, "admissionCenter"),
				valueFieldPath: ["room_info", "room_number"],
				fieldId: "room_no",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("room_type", {}, "admissionCenter"),
				valueFieldPath: ["room_info", "room_type", "room_type"],
				fieldId: "room_type",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bed_id", {}, "admissionCenter"),
				valueFieldPath: ["bed_id"],
				fieldId: "bed_id",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bed_no", {}, "admissionCenter"),
				valueFieldPath: ["bed_no"],
				fieldId: "bed_no",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bed_occupancy_status", {}, "admissionCenter"),
				valueFieldPath: ["bed_status", "name"],
				fieldId: "bed_occupancy_status",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("an", {}, "admissionCenter"),
				valueFieldPath: ["admission_info", "admission_ref"],
				fieldId: "admission_ref",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_id/patient_name", {}, "admissionCenter"),
				valueFieldPath: ["admission_info", "patient_id"],
				fieldId: "patient_id",
				sortable: true,
				formatter(rowData, colDef) {
					return rowData.admission_info.patient_id
						? `${rowData.admission_info.patient_id} / ${rowData.admission_info.patient_name}`
						: "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "admissionCenter"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	public loadBedList() {
		this.isLoading = true;
    this.pageConfig.is_active = 1;
		this.wardSetupServices
			.getAllBedsList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.bedList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.isLoading = false;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onSelectBed(bedDetails: WardSetupBedViewModel) {
		this.dialog
			.open(AddBookedBedComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				panelClass: "add-book-bed",
				data: {
          bedData: bedDetails,
          admitRequestId: this.admitRequestId
        }
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe((res) => {
        if(res) {
          this.reloadAdmitRequest.emit(true);
        }
			});
	}
  public handleFilters(filterData: IFilterData) {
    this.handlePageOnFiltersChangeV2(this.pageConfig);
    this.pageConfig.search_in = filterData.groupSelectSearch1.selectedItemIds?.toString();
    this.pageConfig.search_text = filterData.groupSelectSearch1.searchText?.toString();
    this.loadBedList();
  }


  public wardListApi = (filter: IWardFilters) => {
    filter.selected_id = this.selectedWardIds.toString();
		return this.wardSetupServices.getAllWardForAutoComplete(filter)
	}

  public selectingWard(data:Array<AutoCompleteOption<IWardSetupWard>>){
      if(data.length > 0){
        this.pageConfig.ward_ids = data.map(_x => _x.id)
      }
      else {
        delete this.pageConfig.ward_ids;
      }
      this.loadBedList();
  }

  public selectingRooms(data: Array<AutoCompleteOption<IRoomType>>){
      if(data.length > 0){
        this.pageConfig.room_types = data.map(_x => _x.id)
      }
      else {
        delete this.pageConfig.room_types;
      }
      this.loadBedList();
  }

  // protected roomTypeListApi = () => {
	// 	return this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.ROOM_TYPE });
	// };

  protected roomTypeListApi = (filter: ICommonFiltersV2) => {
		return this.sharedWrapperService
			.getRoomType({
				...filter,
        is_active: 1
			})
			.pipe(
				finalize(() => {
					this._cdr.markForCheck();
				})
			);
	};

	public getEnumData() {
		this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.BED_OCCUPANCY })
		  .pipe(
			this.pickFirstOrUntil(),
		  )
		  .subscribe({
        next: res => {
          const updatedStatus = res.map(item => {
            if (item.value === this.bedStatusEnum.VACANT) {
              return { ...item, status: "neutral" };
            }

            else if (item.value === this.bedStatusEnum.OCCUPIED){
              return { ...item, status: "neutral" };
            }

            else if (item.value === this.bedStatusEnum.HOLD){
              return { ...item, status: "neutral" };
            }

            else if (item.value === this.bedStatusEnum.DISCHARGE_PROCESS){
              return { ...item, status: "neutral" };
            }

            else {
              return item;
            }
          });
          this.catalogChips = updatedStatus;
        }
		  });
		}


	public selectingStatus(data:any){
		if (this.selectedStatus.has(data.id)) {
			this.selectedStatus.delete(data.id);
			this.updateStatusOnSelecting(data,'reset')

		} else {
			this.selectedStatus.add(data.id);
			this.updateStatusOnSelecting(data,'add')

		}

		let forStatus:Array<any> = [...this.selectedStatus]
		this.pageConfig.status = forStatus;

		if(forStatus.length === 0) {
      delete this.pageConfig.status;
    }
		this.loadBedList();
	}

	updateStatusOnSelecting(data: any, mode: string) {
		if (mode === "reset") {
      this.catalogChips.forEach((res: any) => {
				if (res.id === data.id) res.status = "neutral";
			});
		}
		else {
      this.catalogChips.forEach((res: any) => {
				if (data.value === this.bedStatusEnum.VACANT && res.value === this.bedStatusEnum.VACANT) {
					res.status = "primary";
					return;
				};
				if (data.value === this.bedStatusEnum.OCCUPIED && res.value === this.bedStatusEnum.OCCUPIED) {
					res.status = "danger";
					return;
				};
				if (data.value === this.bedStatusEnum.HOLD && res.value === this.bedStatusEnum.HOLD) {
					res.status = "purple";
					return;
				};
				if (data.value === this.bedStatusEnum.DISCHARGE_PROCESS && res.value === this.bedStatusEnum.DISCHARGE_PROCESS) {
					res.status = "cyan";
					return;
				};
			});
		}
	}
    public pageFilterReset(filterData: any) {
        this.pageConfig = {
            page_no: 1,
            page_size: DEFAULT_PAGE_SIZE,
        };
        this.wardControl.setValue(this.selectedWardIds);
        this.roomTypeControl.setValue(this.selectedRoomIds);
        this.selectedStatus.clear();
        this.catalogChips.forEach((chip: { status: string; }) => {
            chip.status = "neutral";
        });
        delete this.pageConfig.status;
    }
}
