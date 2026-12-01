import { filter, finalize, forkJoin, map, Observable, of, switchMap } from "rxjs";

import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { IWardFilters } from "@shared/models/interfaces/http/IWardSetupWard";
import { IWardSetupInPatientRoomViewModel } from "@shared/models/view/ward-setup-in-patient-room.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { AddInPatientRoomComponent } from "../add-in-patient-room/add-in-patient-room.component";
import { RoomFilterComboHelper } from "./room-list-filter-combo.helper";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";

@Component({
	selector: "app-in-patient-room-list",
	templateUrl: "./in-patient-room-list.component.html",
	styleUrls: ["./in-patient-room-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "wardSetup" }],
})
export class InPatientRoomListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") private _statusTemplate: TemplateRef<any>;
	@ViewChild("viewActionTemplate") private _viewActionTemplate!: TemplateRef<any>;
	@ViewChild("roomTypeTemplate") private _roomTypeTemplate!: TemplateRef<any>;

	protected data: any[];
	protected columns: any[];
	protected totalItems$: Observable<number>;
	protected totalItems: number = 0;
	protected filterConfigSearch: Array<IFilterConfig> = [];
	protected sessionFilterData: IFilterData;
	protected isFilterEmpty: boolean;
	protected isLoading: boolean;
	protected showIsActive = new FormControl<boolean>(false);
	protected statusEnum = StatusEnum;

	private _pageConfig: IWardFilters |any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		sort_as: "asc",
		sort_on: "id"
	};

	private readonly _listingTileEnum = ListingTileEnum;

	public resetBtnFilter = { value: false };
	public activeFilter: IFiltersComboConfig = {} as any;
	public filtersComboList: IFiltersComboConfig[] = [];

	constructor(
		private _translocoService: TranslocoService,
		private _breadcrumpV2: BreadcrumbV2Helper,
		private _cdr: ChangeDetectorRef,
		private _dialog: MatDialog,
		private _masterDataService: MasterDataService,
		private _wardSetupWrapperService: WardSetupWrapperService,
		private _utilityService: UtilityService,
		private filterComboHelper: RoomFilterComboHelper
	) {
		super();
	}

	 ngOnInit() {
		this.setDefaultPageV2(this._pageConfig);
		this._setTableConfig();
		this._checkForPreviousFilters();
		this._loadInPatientList();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setBreadcrumbV2();
			this._setFilterConfigSearch();
			this.setComboFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	public openAddUpdateInPatientRoom(viewModelData?: IWardSetupInPatientRoomViewModel): void {
		of(true)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(() => this._getEnums()),
				switchMap(res =>
					this._dialog
						.open(AddInPatientRoomComponent, {
							autoFocus: false,
							width: MODAL_WIDTH_SM,
							panelClass: "add-in-patient-room",
							data: {
								enumData: { ...res },
								viewModelData
							}
						})
						.afterClosed()
				),
				// filter(Boolean)
			)
			.subscribe(() => {
				this._loadInPatientList();
			});
	}

	handleFiltersSearch(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds;

		this._pageConfig = {
			...this._pageConfig,
			search_text: searchText ? (searchText as string) : undefined,
			search_in: selectedItems?.join()
		};
		this._pageConfig.page_no = 1;
		this._pageConfig.page_size = DEFAULT_PAGE_SIZE;

		this._loadInPatientList();
	}

	isShowActiveList() {
		if (this.showIsActive.value) {
			this._pageConfig.is_active = 1;
		} else {
			delete this._pageConfig.is_active;
		}
		this._loadInPatientList();
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this._pageConfig, data);
		this._loadInPatientList();
	}

	sortChanged(data: Sort) {
		this.setSortFieldsV2(this._pageConfig, data);
		this._loadInPatientList();
	}

	private _checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this._listingTileEnum.IN_PATIENT_ROOM_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this._loadInPatientList();
		}
	}

  public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this._pageConfig = {
      page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
    };
	}
  
	// combo-filter
	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this._loadInPatientList();
	}

	public async setComboFilterConfig() {
    await this.filterComboHelper.populateRoomList()
		this.filtersComboList = [
			this.filterComboHelper.roomList,
			this.filterComboHelper.roomType
		];
	}


	formatComboFilterParams(filtersData: any) {
		if (filtersData.hospital) {
			this._pageConfig.hospital_uuid = filtersData.hospital;
		} else {
			delete this._pageConfig.hospital_uuid;
		}

		if (filtersData.department) {
			this._pageConfig.department_uuid = filtersData.department;
		} else {
			delete this._pageConfig.department_uuid;
		}

		if (filtersData.ward) {
			this._pageConfig.ward_id = filtersData.ward;
		} else {
			delete this._pageConfig.ward_id;
		}

		if(filtersData.room_type){
			let checkedValue = [];
			for (const room of filtersData.room_type) {
				if (room.checked) {
					checkedValue.push(room.value);
				}
			}
			checkedValue.length > 0 ? 
			this._pageConfig.room_type_list = checkedValue : 
			delete this._pageConfig.room_type_list;
			
		}else {
			delete this._pageConfig.room_type_list;
		}
	}

	private _setBreadcrumbV2(): void {
		this._breadcrumpV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("ward_setup_in_patient_room", {}, "breadcrumb"),
			items: [
				{
					label: this._translocoService.selectTranslate("ward_setup", {}, "breadcrumb"),
					url: "/ward-setup"
				},
				{
					label: this._translocoService.selectTranslate("ward_setup_in_patient_room", {}, "breadcrumb"),
					url: "/ward-setup/in-patient-room"
				}
			]
		});
	}

	 _setFilterConfigSearch() {
		this.filterConfigSearch = [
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
							id: "room_number",
							displayValue$: this._translocoService.selectTranslate("room_no", {}, "wardSetup"),
							value: "room_number"
						},
						{
							id: "id",
							displayValue$: this._translocoService.selectTranslate("room_id", {}, "wardSetup"),
							value: "id"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
		];
	}

	public _loadInPatientList() {
		this.isLoading = true;
		this._wardSetupWrapperService
			.getInPatientRoomList(this._pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {          
          this.data = response.content ?? [];
          this.totalItems = response.total_elements ?? 0;
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data)
			});
	}

	private _setTableConfig(): void {
		this.columns = [
			{
				columnLabel: of("Room ID"),
				valueFieldPath: ["id"],
				fieldId: "id",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Room No"),
				valueFieldPath: ["roomNo"],
				fieldId: "room_number",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Room Type"),
				valueFieldPath: ["selectedRoomType"],
				fieldId: "room_type",
				sortable: true,
				visible: true,
				show: true,
			},
			{
				columnLabel: of("Ward name"),
				valueFieldPath: ["wardName"],
				fieldId: "ward.ward_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Hospital"),
				valueFieldPath: ["hospital"],
				fieldId: "ward.hospital_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Building"),
				valueFieldPath: ["building"],
				fieldId: "ward.building_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Floor"),
				valueFieldPath: ["floor"],
				fieldId: "ward.floor_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Department"),
				valueFieldPath: ["department"],
				fieldId: "ward.department_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Nurse Station"),
				valueFieldPath: ["nurseStation"],
				fieldId: "ward.station_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: of("Status"),
				valueFieldPath: ["status"],
				fieldId: "status",
				sortable: false,
				visible: true,
				show: true,
				cellTemplate: this._statusTemplate
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "action",
				width: "80px",
				cellTemplate: this._viewActionTemplate,
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	 _getEnums(): Observable<{
		facilityResourceType: number | undefined;
		stationType: number | undefined;
	}> {
		return forkJoin([
			this._masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this._masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		]).pipe(
			map(response => {
				return {
					facilityResourceType: response[0].items.find(value => value.label === FacilityResourceTypesEnum.NURSE_STATION)
						?.idInt,
					stationType: response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt
				};
			})
		);
	}
}
