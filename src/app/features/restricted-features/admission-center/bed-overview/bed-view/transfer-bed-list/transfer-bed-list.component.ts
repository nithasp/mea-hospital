import { finalize } from "rxjs";

import { ChangeDetectorRef, Component, Inject, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { BedOccupancyEnum } from "@shared/enums/admit-request.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { getDefaultErrorHandlerConfig } from "@shared/functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IBedFilters } from "@shared/models/interfaces/filters/IBedFilters";
import { IEnumData } from "@shared/models/interfaces/http/IEnumData";
import { IWardFilters, IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";
import { WardSetupBedViewModel } from "@shared/models/view/ward-setup-bed.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IRoomType } from "@shared/models/interfaces/http/IRoomType";

@Component({
	selector: "app-transfer-bed-list",
	templateUrl: "./transfer-bed-list.component.html",
	styleUrls: ["./transfer-bed-list.component.scss"]
})
export class TransferBedListComponent extends BaseComponent implements OnInit {
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.ADMISSION_CENTER_TRANSFER_BED_LIST);

	public filterConfig: Array<IFilterConfig> = [];
	public sessionFilterData: IFilterData;
	public isFilterEmpty: boolean = true;
	public listingTileEnum = ListingTileEnum;
	public bedList: WardSetupBedViewModel[] = [];
	public isLoading: boolean;
	public totalItems: number;
	public pageNumber: number;
	public columns: ITableColumn<WardSetupBedViewModel>[] = [];
	public pageConfig: IBedFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public wardSelectedPageConfig: IWardFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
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
	public bedOccupancyEnum = BedOccupancyEnum;
	public bedOccupancyOptions: Array<AutoCompleteOption<any>> = [];

	public catalogChips: IChipSet[] | any = [];
	public selectedStatus = new Set();

	constructor(
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<TransferBedListComponent>,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private wardSetupServices: WardSetupWrapperService,
    private _cdr: ChangeDetectorRef,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			selectedWardIds: number[];
			selectedRoomIds: number[];
			id: number;
			currentBedDetails: any;
		}
	) {
		super();
	}

	ngOnInit(): void {
		this.setFilterConfig();
		this.getEnumData();
		this.data.selectedRoomIds.length ? this.roomTypeControl.setValue(this.data.selectedRoomIds) : "";
		this.data.selectedWardIds.length ? this.wardControl.setValue(this.data.selectedWardIds) : "";
	}

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.BED_OCCUPANCY })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.bedOccupancyOptions = res ?? [];
					this.pageConfig.status = this.bedOccupancyOptions
						.filter(option => option.value === this.bedOccupancyEnum.VACANT)
						.map(option => option.id);

					this.catalogChips = res.map(item => {
						let status = "neutral";
						if (item.value === this.bedOccupancyEnum.VACANT) {
							status = "primary";
							this.selectedStatus.add(item.id);
						}
						return { ...item, status };
					});
				}
			});
	}

	public selectingStatus(data: any) {
		if (this.selectedStatus.has(data.id)) {
			this.selectedStatus.delete(data.id);
			this.updateStatusOnSelecting(data, "reset");
		} else {
			this.selectedStatus.add(data.id);
			this.updateStatusOnSelecting(data, "add");
		}

		let forStatus: Array<any> = [...this.selectedStatus];
		this.pageConfig.status = forStatus;

		if (forStatus.length === 0) {
			delete this.pageConfig.status;
		}
		this.loadBedList();
	}

	updateStatusOnSelecting(data: any, mode: string) {
		if (mode === "reset") {
			this.catalogChips.forEach((res: any) => {
				if (res.id === data.id) res.status = "neutral";
			});
		} else {
			this.catalogChips.forEach((res: any) => {
				if (data.value === this.bedOccupancyEnum.VACANT && res.value === this.bedOccupancyEnum.VACANT) {
					res.status = "primary";
					return;
				}
				if (data.value === this.bedOccupancyEnum.OCCUPIED && res.value === this.bedOccupancyEnum.OCCUPIED) {
					res.status = "danger";
					return;
				}
				if (data.value === this.bedOccupancyEnum.HOLD && res.value === this.bedOccupancyEnum.HOLD) {
					res.status = "purple";
					return;
				}
				if (
					data.value === this.bedOccupancyEnum.DISCHARGE_PROCESS &&
					res.value === this.bedOccupancyEnum.DISCHARGE_PROCESS
				) {
					res.status = "cyan";
					return;
				}
			});
		}
	}

	public setFilterConfig() {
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
			this.pageConfig.room_types = this.data.selectedRoomIds;
			this.pageConfig.ward_ids = this.data.selectedWardIds;
		}, TABLE_LOAD_DELAY);
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadBedList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadBedList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("ward_name", {}, "admissionCenter"),
				valueFieldPath: ["room_info", "ward", "ward_name"],
				fieldId: "start_date_input",
				width: "130px",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("room_no", {}, "admissionCenter"),
				valueFieldPath: ["room_info", "room_number"],
				fieldId: "room_no",
				width: "130px",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("room_type", {}, "admissionCenter"),
				valueFieldPath: ["room_info", "room_type", "room_type"],
				fieldId: "room_type",
				width: "130px",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bed_no", {}, "admissionCenter"),
				valueFieldPath: ["bed_no"],
				fieldId: "bed_no",
				width: "100px",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("hospital", {}, "admissionCenter"),
				valueFieldPath: ["hospital"],
				fieldId: "code_id",
				sortable: true,
				width: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("building", {}, "admissionCenter"),
				valueFieldPath: ["building"],
				fieldId: "building",
				sortable: true,
				width: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("floor", {}, "admissionCenter"),
				valueFieldPath: ["room_info", "ward", "floor_name"],
				fieldId: "floor",
				sortable: true,
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "admissionCenter"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				class: "align-middle",
				width: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("nurse_station", {}, "admissionCenter"),
				valueFieldPath: ["station_name"],
				fieldId: "station_name",
				width: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("bed_occupancy_status", {}, "admissionCenter"),
				valueFieldPath: ["bed_status", "name"],
				fieldId: "bed_occupancy_status",
				sortable: true,
				width: "160px",
				pinned: "right"
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_id/patient_name", {}, "admissionCenter"),
				valueFieldPath: ["admission_info", "patient_id"],
				fieldId: "patient_id",
				sortable: true,
				pinned: "right",
				width: "200px",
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

	public handleFilters(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1.selectedItemIds?.toString();
		this.pageConfig.search_text = filterData.groupSelectSearch1.searchText?.toString();
		this.loadBedList();
	}

	public wardListApi = (filter: IWardFilters) => {
		filter.selected_id = this.data.selectedWardIds.toString();
		return this.wardSetupServices.getAllWardForAutoComplete(filter);
	};

	public selectingWard(data: Array<AutoCompleteOption<IWardSetupWard>>) {
		if (data.length > 0) {
			this.pageConfig.ward_ids = data.map(_x => _x.id);
		} else {
			delete this.pageConfig.ward_ids;
		}
		this.loadBedList();
	}

	public selectingRooms(data: Array<AutoCompleteOption<IRoomType>>) {
		if (data.length > 0) {
			this.pageConfig.room_types = data.map(_x => _x.id);
		} else {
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

	public transferConfirmData(confirmedBed: any) {
		this.matDialogRef.close({
			currentBed: this.data.currentBedDetails,
			newBed: confirmedBed
		});
	}
}
