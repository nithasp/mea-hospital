import { forkJoin } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatCalendarCellCssClasses } from "@angular/material/datepicker";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { FiltersComboStateService } from "@shared/components/wrapper/filters-combo/filters-combo-state.service";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { formatDate, formatDateTime } from "@shared/functions/date.functions";
import { getDefaultErrorHandlerConfig } from "@shared/functions/utility.functions";
import {
	IBtnCheckboxFilterConfig,
	IBtnDateFilterConfig,
	IFilterConfig,
	IFilterData
} from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboAutoComplete, IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { OrAppointmentEditComponent } from "./or-appointment-edit/or-appointment-edit.component";
import { OrRequestComboFilter } from "./or-request-appointment-list-item.helper";

@Component({
	selector: "app-or-request-appoinment-list",
	templateUrl: "./or-request-appoinment-list.component.html",
	styleUrls: ["./or-request-appoinment-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class OrRequestAppoinmentListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("comboFilter") comboFilter: FiltersComboComponent;
	public selectedTabIndex = 0;
	@ViewChild("tabTemplate") tabTemplate: TemplateRef<any>;
	public tabs: ITab[] = [];
	public activeFilter: IFiltersComboConfig = {} as any;
	public filtersComboList: IFiltersComboConfig[] = [];
	public resetBtnFilter = { value: false };
	public isPopoverOpen: boolean = false;

	constructor(
		private translocoService: TranslocoService,
		private orRequestComboFilter: OrRequestComboFilter,
		private opdWrapperService: OpdWrapperService,
		private masterDataService: MasterDataService,
		private matDialog: MatDialog,
		private filtersComboStateService: FiltersComboStateService
	) {
		super();
	}
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_LAB_ITEM);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;
	public ListData: any[] = [];
	public columns: ITableColumn<any>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;

	public labClassFilterConfig: IBtnCheckboxFilterConfig;
	public startDateFilterConfig: IBtnDateFilterConfig;

	public collapsed: boolean = true;
	public filterSelectedDepartment: string;
	public facilityResourceType: number;
	public stationType: number;

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit() {
		// this.setDefaultPageV2(this.pageConfig);
		// this.initAutoCompleteAPI();
		// this.checkPermissions();
		// this.setBreadcrumbV2();
		this.getFacilityStationTypeEnum();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setComboFilterConfig();
		}, TABLE_LOAD_DELAY);

		this.tabs.push(
			{
				label$: this.translocoService.selectTranslate("list", {}, "opd"),
				contentTemplate: this.tabTemplate
			},
			{
				label$: this.translocoService.selectTranslate("calendar", {}, "opd"),
				contentTemplate: this.tabTemplate
			}
		);
	}

	collapse() {
		this.collapsed = !this.collapsed;
	}

	private getFacilityStationTypeEnum() {
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe()
			.subscribe({
				next: response => {
					this.facilityResourceType = response[0].items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
				}
			});
	}
	public tabChanged(event: number | string) {
		this.selectedTabIndex = +event;
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("date_time", {}, "opd"),
				// valueFieldPath: ["apt_id"],
				fieldId: "date",
				minWidth: "120px",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("apt_id", {}, "opd"),
				// valueFieldPath: ["apt_id"],
				fieldId: "apt_id",
				minWidth: "160px",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("hospital_clinic", {}, "opd"),
				// valueFieldPath: ["hospital/clinic"],
				fieldId: "hospital/clinic",
				width: "23%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("department_station", {}, "opd"),
				// valueFieldPath: ["department/station"],
				fieldId: "department/station",
				width: "23%",
				sortable: true,
				show: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("modality", {}, "opd"),
				// valueFieldPath: ["modality"],
				fieldId: "modality",
				width: "21%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("doctor", {}, "opd"),
				// valueFieldPath: ["doctor"],
				fieldId: "doctor",
				width: "21%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("schedule_by", {}, "opd"),
				// valueFieldPath: ["schedule_by"],
				fieldId: "schedule_by",
				width: "21%",
				sortable: true,
				show: false,
				hide: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Note", {}, "opd"),
				// valueFieldPath: ["note"],
				fieldId: "Note",
				width: "23%",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "opd"),
				// valueFieldPath: ["is_active"],
				fieldId: "status",
				cellTemplate: this.statusTemplate,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "opd"),
				// valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.actionTemplate,
				class: "align-middle",
				pinned: "right",
				fixed: true,
				show: true,
				disabled: true
			}
		] as ITableColumn<any>[];
	}
	private setDepartmentId() {
		//  TODO:
		this.filtersComboStateService._filterValue$.subscribe(res => {
      if(this.filterSelectedDepartment !=res.department){
        this.orRequestComboFilter.OrRequestLocationInfo.tabList[0].tabFiltersConfig.length = 2;
      }
			this.filterSelectedDepartment = res.department;
			const filter = {
				page: 1,
				q: {
					selectedIdOnTop: [],
					filters: {
						department: this.filterSelectedDepartment,
						facilityResourceType: this.facilityResourceType,
						stationType: this.stationType
					},
					searches: {
						staffFullName: ""
					},
					pageSize: 15
				}
			};
			if (
				this.filterSelectedDepartment &&
				this.orRequestComboFilter.OrRequestLocationInfo.tabList[0].tabFiltersConfig.length == 2
			) {
				this.orRequestComboFilter.OrRequestLocationInfo.tabList[0].tabFiltersConfig.push({
					filterType: FiltersComboEnum.AUTOCOMPLETE,
					filterConfig: {
						id: "station",
						labelName$: this.translocoService.selectTranslate("station", {}, "opd"),
						isPaginatedData: false,
						isAsyncData: false,
						multiple: false,
						isSeacrchAble: true,
						options: this.opdWrapperService.getStationAutoCompleteFilter(filter)
					} as any as IFiltersComboAutoComplete<any>
				});
			}
		});
	}

	public setComboFilterConfig() {
		this.filtersComboList = [
			this.orRequestComboFilter.OrRequestLocationInfo,
			this.orRequestComboFilter.OrRequestStatusInfo
		];
		this.setDepartmentId();
	}

	appointmentList() {
		this.ListData = [];
		this.isLoading = false;
	}

	onEditClicked(row: any) {}

	public labClassFilterEmit(event: Array<number>) {
		if (event.length) {
			this.pageConfig.lab_class = event.toString();
		} else {
			delete this.pageConfig.lab_class;
		}
	}

	public startDateFilterEmit(event: string | null) {
		if (event) {
			this.pageConfig.start_date = formatDateTime(event, "DD-MM-YYYY");
		} else {
			delete this.pageConfig.start_date;
		}
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
	}

	public handleComboFilters(filtersData: any) {
		this.formatComboFilterParams(filtersData);
		this.loadOrRequestAppointmentList();
	}

	public loadOrRequestAppointmentList() {}

	private formatComboFilterParams(filtersData: any) {}
	dateClass = (date: Date): MatCalendarCellCssClasses => {
		const curDate = Number(formatDate(date, "DD"));

		if (curDate % 5 == 0) {
			return "status-primary";
		} else if (curDate % 4 === 0) {
			return "status-error";
		} else if (curDate % 2 === 0) {
			return ["status-bg-danger", "status-indicator-danger"];
		} else if (curDate % 3 === 0) {
			return "status-text-success";
		} else if (curDate === 1) {
			return "status-info";
		}

		return "status-indicator-success";
	};

	public onEditAppointment() {
		this.matDialog.open(OrAppointmentEditComponent, {
			autoFocus: false,
			width: MODAL_WIDTH_SM
		});
	}

	public onOpenHospitalBuildingPopover() {
		this.isPopoverOpen = true;
	}

	public cancelFilter() {
		this.isPopoverOpen = false;
	}
}
