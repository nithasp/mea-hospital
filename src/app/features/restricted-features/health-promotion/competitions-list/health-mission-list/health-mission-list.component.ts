import { Observable, of, tap, finalize } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IChipStatus } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { CustomBaseComponent } from "../../../setting/core/components/base/custom-base.component";
import { IHealthComunityFilters } from "../../../setting/core/interfaces/base/IFilters";
import { TreatmentRightWrapperService } from "../../../setting/core/services/wrapper/treatment-right-wrapper.service";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { HealthMissionListViewModel } from "../../core/views/healthMissionList.view";
import { IStatus } from "../../core/interfaces/http/IStatus";

import { FormBuilder, FormGroup } from "@angular/forms";
import {
	AddHealthMissionPayload,
	EditHealthMissionStatusPayload
} from "../../core/models/payloads/add-health-mission.payload";
import {
	AddHealthMissionTabForm,
	AddHealthMissionTabFormModel
} from "../../core/models/forms/add-health-mission-tab.form";

@Component({
	selector: "app-health-mission-list",
	templateUrl: "./health-mission-list.component.html",
	styleUrls: ["./health-mission-list.component.scss", "../competitions-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthMissionListComponent extends CustomBaseComponent implements OnInit, AfterViewInit {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("forwardingPersonTemplate") forwardingPersonTemplate!: TemplateRef<any>;

	dataList: HealthMissionListViewModel[] = [];
	columns: ITableColumn<HealthMissionListViewModel>[];
	totalItems$: Observable<number>;
	totalItems: number = 0;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_CLINIC_LIST);

	statusEnum = StatusEnum;
	pageConfig: IHealthComunityFilters = {
		page: 1,
		per_page: DEFAULT_PAGE_SIZE,
		search_word: "",
		search_in: "",
		group_by_status: "1,2,3"
		// filters: {}
	};

	tabs: ITab[] = [];

	chipStatus: IChipStatus[] = [
		{
			id: 1,
			value: "Draft",
			status: "neutral"
		},
		{
			id: 2,
			value: "Active",
			status: "active"
		},
		{
			id: 3,
			value: "InActive",
			status: "inactive"
		}
	];

	// Filter
	selectedCategory: string[] = [];
	paramFilterStatus: string = "";
	selectedStatus: number[] = [];
	selectedStatusLabels: string[] = [];
	filterCount: number = 0;
	isFilterOpen: boolean = false;
	statusOptions: any[] = [];

	// form control
	formGroupAddHealthMission: FormGroup<AddHealthMissionTabForm>;

	constructor(
		private router: Router,
		private treatmentRightWrapperService: TreatmentRightWrapperService,
		private translocoService: TranslocoService,
		private healthCareWrapperService: HealthCareWrapperService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private fb: FormBuilder
	) {
		super();
	}

	ngOnInit() {
		this.formGroupAddHealthMission = this.fb.group<AddHealthMissionTabForm>(new AddHealthMissionTabForm());
		this.setDefaultPage(this.pageConfig);
		this.getFilterConfig();
		this.checkForPreviousFilters();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();

			this.fetchDataList();
			this.getStatusList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	getForwardingPerson = () => {
		return this.treatmentRightWrapperService.getRightTypes();
	};

	getRequisitionType = (): Observable<Array<AutoCompleteOption<any>>> => {
		return of([
			{
				id: 1,
				displayValue$: this.translocoService.selectTranslate("OPD", {}, "patientReferral"),
				data: null,
				value: 1
			},
			{
				id: 2,
				displayValue$: this.translocoService.selectTranslate("OPD (นอกเวลา)", {}, "patientReferral"),
				data: null,
				value: 2
			},
			{
				id: 3,
				displayValue$: this.translocoService.selectTranslate("IPD", {}, "patientReferral"),
				data: null,
				value: 3
			}
		]);
	};
	getFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				isGroupControl: true,
				config: {
					inputType: "text",
					items: [
						// TODO: update search filter to use new employee code to search
						{
							id: "title", // รหัสพนักงาน
							displayValue$: this.translocoService.selectTranslate("Title", {}, "healthPromotion"),
							value: "title"
						},

						{
							id: "createBy", // ชื่อ/นามสกุล
							displayValue$: this.translocoService.selectTranslate("Create By", {}, "healthPromotion"),
							value: "createBy"
						}
					]
				} as IFilterGroupSelectSearchConfig
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORP_SETUP_CLINIC);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.fetchDataList();
		}
	}

	openAddHealthMission() {
		this.router.navigate(["/health-promotion/competitions/health-mission-info/add"]);
	}

	handleFilters(filterData: IFilterData) {
		let keyword = filterData.groupSelectSearch1.searchText;
		let selectedItemId = filterData.groupSelectSearch1.selectedItemId;
		keyword = setNullIfEmpty(keyword as string);
		selectedItemId = setNullIfEmpty(selectedItemId as string);

		this.pageConfig = {
			...this.pageConfig,
			search_word: keyword ?? "",
			search_in: selectedItemId ?? ""
		};

		this.handlePageOnFiltersChange(this.pageConfig);
		this.fetchDataList();
	}

	fetchDataList() {
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.healthCareWrapperService
			.getAllMissionList(this.pageConfig)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					console.log("response.items=>", response.items);
					this.dataList = response.items;
					this.totalItems = response.total_record ?? 0;
				},
				error: err => {
					console.log(err);
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	handleClickViewMissionDetail(row: HealthMissionListViewModel) {
		this.router.navigate([`/health-promotion/competitions/health-mission-info/view/${row.id}`]);
	}

	handleClickEditMissionDetail(row: HealthMissionListViewModel) {
		this.router.navigate([`/health-promotion/competitions/health-mission-info/edit/${row.id}`]);
	}

	openConfirmDeleteDialog(row: HealthMissionListViewModel) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate("Comfirm Deletion Of Mission Msg", {}, "healthPromotion"),
					title: this.translocoService.selectTranslate("Confirm Deletion of Mission Data", {}, "healthPromotion"),
					deleteActionCallback: () => this.deleteMissionDetail(row.id),
					successMsg: this.translocoService.translate("Mission deleted successfully", {}, "healthPromotion")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.fetchDataList();
					}
				}
			});
	}

	deleteMissionDetail = (missionId: number) => {
		return this.healthCareWrapperService.deleteMission(`${missionId}`);
	};

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.fetchDataList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.fetchDataList();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: null,
				fieldId: "index",
				type: "sequence",
				width: "50px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "healthPromotion"),
				valueFieldPath: ["status_id"],
				fieldId: "status_id",
				width: "120px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Create Date", {}, "healthPromotion"),
				valueFieldPath: ["create_date_buddhist_format"],
				fieldId: "create_date_buddhist_format",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Mission Name", {}, "healthPromotion"),
				valueFieldPath: ["title"],
				fieldId: "title",
				width: "250px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Mission", {}, "healthPromotion"),
				valueFieldPath: ["detail"],
				fieldId: "detail",
				width: "250px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Reward To Be Received", {}, "healthPromotion"),
				valueFieldPath: ["amount_coin"],
				fieldId: "amount_coin",
				width: "150px",
				class: "align-center",
				formatter(rowData: any) {
					return `${rowData.amount_coin} ${rowData.type_reward.type}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("Last Modified Date", {}, "healthPromotion"),
				valueFieldPath: ["update_at_buddhist_format"],
				fieldId: "update_at_buddhist_format",
				width: "200px",
				class: "align-center"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Create By", {}, "healthPromotion"),
				valueFieldPath: ["create_by"],
				fieldId: "create_by"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.actionTemplate,
				pinned: "right",
				width: "50px"
			}
		];
	}

	// Customize filter
	toggleFilter() {
		this.isFilterOpen = !this.isFilterOpen;
	}

	ApplyFilter() {
		this.toggleFilter();

		this.pageConfig = {
			...this.pageConfig,
			group_by_status: this.paramFilterStatus
		};

		this.handlePageOnFiltersChange(this.pageConfig);
		this.fetchDataList();
	}

	clearFilters() {
		this.selectedCategory = [];
		this.selectedStatus = [];
		this.selectedStatusLabels = [];
    this.paramFilterStatus = "";
	}

	onStatusChange(status: any): void {
		const statusId = status.id;
		const index = this.selectedStatus.indexOf(statusId);
		if (index !== -1) {
			this.selectedStatus.splice(index, 1);
		} else {
			this.selectedStatus.push(statusId);
		}

		this.paramFilterStatus = this.selectedStatus.join(",");

		if (this.selectedStatus.length === 0) {
			this.paramFilterStatus = this.statusOptions.map((i: any) => i.id).join(",");
		}
	}

	getStatusList() {
		this.healthCareWrapperService
			.getStatusList()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.statusOptions = response;
					this.chipStatus = response;
				}
			});
	}

	handleSelectStatusChange(missionId: any, status: string | number | boolean) {
		this.isLoading = true;
		this.healthCareWrapperService
			.getMissionDetail(missionId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					let payload = EditHealthMissionStatusPayload.mapFromFormModel({ ...response, status } as any);
					this.healthCareWrapperService
						.updateMission(payload, missionId)
						.pipe(
							this.pickFirstOrUntil(),
							finalize(() => (this.isLoading = false))
						)
						.subscribe({
							next: () => {
								this.utilityService.showSnackBarCloseLabel("Mission updated successfully");
								this.fetchDataList();
							},
							error: err => this.utilityService.displayErrorSnackbar(err)
						});
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}
}
