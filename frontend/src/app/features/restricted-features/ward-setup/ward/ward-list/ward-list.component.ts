import { finalize, Observable, of } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig,
	IMultipleCheckboxFilterconfig
} from "@shared/models/interfaces/computed/IFilter";
import { IWardFilters } from "@shared/models/interfaces/http/IWardSetupWard";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { IFiltersComboAutoComplete, IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";

import { WardCreateComponent } from "../ward-create/ward-create.component";
import { WardFilterComboHelper } from "./ward-list-filter-combo.helper";

@Component({
	selector: "app-ward-list",
	templateUrl: "./ward-list.component.html",
	styleUrls: ["./ward-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "wardSetup" }]
})
export class WardListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("roomTypeTemplate") roomTypeTemplate!: TemplateRef<any>;

	data: any[];
	columns: any[];
	totalItems$: Observable<number>;
	totalItems: number = 0;
	isFilterEmpty: boolean;

	isLoading: boolean;
	filterConfigSearch: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	listingTileEnum = ListingTileEnum;
	pageConfig: IWardFilters = {
    page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
  };

	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.WARD_LIST);
	statusEnum = StatusEnum;
	RoomItemList: IChipSet[] | any[];
	public showIsActive = new FormControl<boolean>(false);
	public resetBtnFilter = { value: false };
	public activeFilter: IFiltersComboConfig = {} as any;
	  public filtersComboList: IFiltersComboConfig[] = [];

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	constructor(
		public dialog: MatDialog,
		private authenticationService: AuthenticationService,
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute,
		private utilityService: UtilityService,
		private cdRef: ChangeDetectorRef,
		private breadcrumpV2: BreadcrumbV2Helper,
		private wardSetupWrapperService: WardSetupWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private opdWrapperService: OpdWrapperService,
		private filterComboHelper: WardFilterComboHelper
	) {
		super();
	}

	ngOnInit(): void {
		this.setDefaultPageV2(this.pageConfig);
		this.setTableConfig();
		this.checkForPreviousFilters();
		this.loadWardList();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setFilterConfigSearch();
			this.setComboFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	loadWardList() {
		this.isLoading = true;
		const filters = {
			...this.pageConfig,
			selected_id: "1",
			field_set: this.pageConfig.search_in
		};

		this.wardSetupWrapperService
			.getAllWardsList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response?.total_elements ?? 0;
					this.data = response?.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadWardList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadWardList();
	}

	public isShowActiveList() {
		if (this.showIsActive.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadWardList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

  public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.pageConfig = {
      page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
    };
	}

	// combo-filter
	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadWardList();
	}

	public async setComboFilterConfig() {
    await this.filterComboHelper.populateWardList()
		this.filtersComboList = [
			this.filterComboHelper.wardList,
			this.filterComboHelper.roomType
		];
	}


	private formatComboFilterParams(filtersData: any) {

		if (filtersData.hospital) {
			this.pageConfig.hospital_uuid = filtersData.hospital;
		} else {
			delete this.pageConfig.hospital_uuid;
		}

		if (filtersData.department) {
			this.pageConfig.department_uuid = filtersData.department;
		} else {
			delete this.pageConfig.department_uuid;
		}

		if(filtersData.room_type){
			let checkedValue = [];
			for (const room of filtersData.room_type) {
				if (room.checked) {
					checkedValue.push(room.value);
				}
			}
			checkedValue.length > 0 ? 
			this.pageConfig.room_type_list = checkedValue : 
			delete this.pageConfig.room_type_list;
			
		}else {
			delete this.pageConfig.room_type_list;
		}
	}

	public handleFiltersSearch(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
    this.setFilterParams(filterData)
		this.loadWardList();
	}

  private setFilterParams(filterData:IFilterData){
      if(filterData.autocompleteInput2){
        this.pageConfig.department_uuid  = filterData.autocompleteInput2.toString();
      }else {
        delete this.pageConfig.department_uuid;
      }

      if(filterData.autocompleteInput1){
        this.pageConfig.hospital_uuid = filterData.autocompleteInput1.toString();
      }
      else {
        delete this.pageConfig.hospital_uuid;
      }
      
  }

	setFilterConfigSearch() {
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
							id: "ward_name",
							displayValue$: this.translocoService.selectTranslate("ward_name", {}, "wardSetup"),
							value: "Ward Name"
						},
						{
							id: "id",
							displayValue$: this.translocoService.selectTranslate("ward_id", {}, "wardSetup"),
							value: "id"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.WARD_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadWardList();
		}
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("ward_id", {}, "wardSetup"),
				valueFieldPath: ["ward_id"],
				fieldId: "id",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("ward_name", {}, "wardSetup"),
				valueFieldPath: ["ward_name"],
				fieldId: "ward_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("hospital", {}, "wardSetup"),
				valueFieldPath: ["hospital_name"],
				fieldId: "hospital_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("building", {}, "wardSetup"),
				valueFieldPath: ["building_name"],
				fieldId: "building_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("floor", {}, "wardSetup"),
				valueFieldPath: ["floor_name"],
				fieldId: "floor_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "wardSetup"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("nurse_station", {}, "wardSetup"),
				valueFieldPath: ["station_name"],
				fieldId: "station_name",
				sortable: true,
				visible: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("room_type", {}, "wardSetup"),
				valueFieldPath: ["room_type_list"],
				fieldId: "room_type_list",
				sortable: true,
				visible: true,
				show: true,
				cellTemplate: this.roomTypeTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "wardSetup"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				sortable: false,
				visible: true,
				show: true,
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "action",
				width: "60px",
				cellTemplate: this.viewActionTemplate,
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("ward_setup_ward", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("ward_setup", {}, "breadcrumb"),
					url: "/ward-setup"
				},
				{
					label: this.translocoService.selectTranslate("ward_setup_ward", {}, "breadcrumb"),
					url: "/ward-setup/ward"
				}
			]
		});
	}

	onAddEditWard(rowId?: any, rowData?: any) {
		this.dialog
			.open(WardCreateComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				panelClass: "add-ward-setup-ward",
				data: { rowData: rowData, rowId: rowId }
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this.loadWardList();
			});
	}
}
