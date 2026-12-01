import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH, PAGE_LOAD_DELAY, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { ErrorHandlerEnum } from '@shared/enums/error-handler.enum';
import { FilterEnum } from '@shared/enums/filter.enum';
import { ListingTileEnum } from '@shared/enums/listing-tile.enum';
import { getDefaultErrorHandlerConfig, hasFilterDataInSessionStorage } from '@shared/functions';
import { IFilterAutoCompleteConfig, IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from '@shared/models/interfaces/computed/IFilter';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { IChipSet } from '@ui/chips/chips.interfaces';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { Observable, finalize, of } from 'rxjs';
import { AddBedComponent } from '../add-bed/add-bed.component';
import { WardSetupWrapperService } from '@shared/services/local-services/wrapper/ward-setup-wrapper.service';
import { IWardFilters } from '@shared/models/interfaces/http/IWardSetupWard';
import { FormControl } from '@angular/forms';
import { BedFilterComboHelper } from './bed-list-filter-combo.helper';
import { IFiltersComboConfig } from '@shared/models/interfaces/computed/IFiltersCombo';
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";

@Component({
  selector: 'app-bed-list',
  templateUrl: './bed-list.component.html',
  styleUrls: ['./bed-list.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "wardSetup" }]
})
export class BedListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;

	data: any[];
	columns: any[];
	totalItems$: Observable<number>;
	totalItems: number = 0;
	isFilterEmpty: boolean;

	isLoading: boolean;
	filterConfigSearch: Array<IFilterConfig> = [];
	sessionFilterData: IFilterData;
	listingTileEnum = ListingTileEnum;
	pageConfig: IWardFilters | any = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
	};
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.WARD_LIST);
  filterHospitalItems: any = [];
  filterDepartmentItems: any = [];
  filterWardItems: any = [];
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
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private wardSetup: WardSetupWrapperService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
		private hospitalWrapperService: HospitalWrapperService,
		private filterComboHelper: BedFilterComboHelper
  ) {
    super();
  }

  async ngOnInit() {
	this.setDefaultPageV2(this.pageConfig);
	this.setTableConfig();
	this.checkForPreviousFilters();
	this.loadBedList();
	console.log("check",  await this.hospitalWrapperService.getHospitalAutoCompleteFilter())
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
			this.setBreadcrumbV2();
			this.setFilterConfigSearch();
			this.setComboFilterConfig();
		}, 2000);
  }

  loadBedList() {
	this.isLoading = true;
	this.wardSetup
	.getAllBedsList(this.pageConfig)
	.pipe(
		this.pickFirstOrUntil(),
		finalize(() => (this.isLoading = false))
	)
	.subscribe({
		next: response => {
      this.data = response.content ?? [];
      this.totalItems = response.total_elements ?? 0;
		},
		error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
	});
}

public async setComboFilterConfig() {
  await this.filterComboHelper.populateBedList()
	this.filtersComboList = [
		this.filterComboHelper.bedList,
		this.filterComboHelper.roomType
	];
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
						id: "id",
						displayValue$: this.translocoService.selectTranslate("bed_id", {}, "wardSetup"),
						value: "id"
					},
					{
						id: "bed_no",
						displayValue$: this.translocoService.selectTranslate("bed_no", {}, "wardSetup"),
						value: "bed_no"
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
		this.loadBedList();
	}
}


  private setTableConfig() {
	this.columns = [
		{
			columnLabel: this.translocoService.selectTranslate("bed_id", {}, "wardSetup"),
			valueFieldPath: ["bed_id"],
			fieldId: "id",
			sortable: true,
			visible: true,
			show: true
		},
		{
			columnLabel: this.translocoService.selectTranslate("bed_no", {}, "wardSetup"),
			valueFieldPath: ["bed_no"],
			fieldId: "bed_no",
			sortable: true,
			visible: true,
			show: true
		},
		{
			columnLabel: this.translocoService.selectTranslate("room_no", {}, "wardSetup"),
			valueFieldPath: ["room_info","room_number"],
			fieldId: "room_info.room_number",
			sortable: true,
			visible: true,
			show: true
		},
		{
			columnLabel: this.translocoService.selectTranslate("room_type", {}, "wardSetup"),
			valueFieldPath: ["room_info","room_type","room_type"],
			fieldId: "room_info.room_type.name",
			sortable: true,
			visible: true,
			show: true
		},
		{
			columnLabel: this.translocoService.selectTranslate("ward_name", {}, "wardSetup"),
			valueFieldPath: ["ward_name"],
			fieldId: "room_info.ward.ward_name",
			sortable: true,
			visible: true,
			show: true
		},
		{
			columnLabel: this.translocoService.selectTranslate("hospital", {}, "wardSetup"),
			valueFieldPath: ["hospital"],
			fieldId: "room_info.ward.hospital_name",
			sortable: true,
			visible: true,
			show: true
		},
		{
			columnLabel: this.translocoService.selectTranslate("building", {}, "wardSetup"),
			valueFieldPath: ["room_info","ward","building_name"],
			fieldId: "room_info.ward.building_name",
			sortable: true,
			visible: true,
			show: true
		},
		{
			columnLabel: this.translocoService.selectTranslate("floor", {}, "wardSetup"),
			valueFieldPath: ["room_info","ward","floor_name"],
			fieldId: "room_info.ward.floor_name",
			sortable: true,
			visible: true,
			show: true
		},
		{
			columnLabel: this.translocoService.selectTranslate("department", {}, "wardSetup"),
			valueFieldPath: ["room_info","ward","department_name"],
			fieldId: "room_info.ward.department_name",
			sortable: true,
			visible: true,
			show: true
		},
		{
			columnLabel: this.translocoService.selectTranslate("nurse_station", {}, "wardSetup"),
			valueFieldPath: ["room_info","ward","station_name"],
			fieldId: "room_info.ward.station_name",
			sortable: true,
			visible: true,
			show: true
		},
		{
			columnLabel: of("Status"),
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
			width: "80px",
			cellTemplate: this.viewActionTemplate,
			class: "align-middle",
			pinned: "right"
		}
	];
}

  private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("ward_setup_bed", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("ward_setup", {}, "breadcrumb"),
					url: "/ward-setup/bed"
				},
				{
					label: this.translocoService.selectTranslate("ward_setup_bed", {}, "breadcrumb"),
          url: "/ward-setup/bed"
				}
			]
		});
	}

	handleFiltersSearch(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds;

		this.pageConfig = {
			...this.pageConfig,
			search_text: searchText ? (searchText as string) : undefined,
			search_in: selectedItems?.join()
		};
		this.pageConfig.page_no = 1;
		this.pageConfig.page_size = DEFAULT_PAGE_SIZE;
		this.loadBedList();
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
		this.loadBedList();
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

		if (filtersData.ward) {
			let wardIds = [];
			wardIds.push(filtersData.ward);
			this.pageConfig.ward_ids = wardIds;
		} else {
			delete this.pageConfig.ward_ids;
		}

		if(filtersData.room_type){
			let checkedValue = [];
			for (const room of filtersData.room_type) {
				if (room.checked) {
					checkedValue.push(room.value);
				}
			}
			checkedValue.length > 0 ? 
			this.pageConfig.room_types = checkedValue : 
			delete this.pageConfig.room_types;
			
		}else {
			delete this.pageConfig.room_types;
		}
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadBedList();
	}
	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadBedList();
	}

  public isShowActiveList() {
		if (this.showIsActive.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
    this.loadBedList();
	}

	public openCreate(isEdit: boolean = false, id: number | null = null) {
		this.matDialog
			.open(AddBedComponent, {
				width: MODAL_WIDTH,
				autoFocus: false,
				data: {
					isEditMode: isEdit,
					id: id
				}
			})
			.afterClosed()
			.subscribe(result => {
				if (result) {
					this.loadBedList();
				}
			});
	}
}
