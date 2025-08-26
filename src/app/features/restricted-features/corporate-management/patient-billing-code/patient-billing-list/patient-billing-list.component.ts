import { finalize } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { CorpPatientBillingCodeViewModel } from "@shared/models/view/corp-patient-billing-code.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CorpPatientBillingCodeWrapperService } from "@shared/services/local-services/wrapper/corp-patient-billing-code-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { PatientBillingViewComponent } from "../patient-billing-view/patient-billing-view.component";

@Component({
	selector: "app-patient-billing-list",
	templateUrl: "./patient-billing-list.component.html",
	styleUrls: ["./patient-billing-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPatientBillingCode" }]
})
export class PatientBillingListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("itemViewComponent") itemViewComponent: PatientBillingViewComponent;

	public isLoading = true;
	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public sessionFilterData: IFilterData;
	public columns: ITableColumn<CorpPatientBillingCodeViewModel>[] = [];
	public filterConfig: Array<IFilterConfig> = [];
	public isFilterEmpty: boolean = true;
	public listingTileEnum = ListingTileEnum;
	public showIsActive = new FormControl<boolean>(false);
	public statusEnum = StatusEnum;
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_PATIENT_BILLING_CODE);

	public PatientBillingList: CorpPatientBillingCodeViewModel[] = [];

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private router: Router,
		private patientBillingWrapperServices: CorpPatientBillingCodeWrapperService
	) {
		super();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadPatientBillingList();
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	loadPatientBillingList() {
		this.isLoading = true;
		this.patientBillingWrapperServices
			.getAllPatientBillingItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response?.total_elements ?? 0;
					this.PatientBillingList = response?.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("corp_patient_billing_list", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("billing_code", {}, "breadcrumb"),
					url: "/corporate-management/patient-billing-code"
				},
				{
					label: this.translocoService.selectTranslate("opd_billing_code", {}, "breadcrumb"),
					url: "/corporate-management/patient-billing-code"
				}
			]
		});
	}

	ngOnInit(): void {
		this.setFilterConfig();
	}

	private setFilterConfig() {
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
							id: "code_id",
							displayValue$: this.translocoService.selectTranslate("code_id", {}, "corpPatientBillingCode"),
							value: "code_id"
						},
						{
							id: "english_name",
							displayValue$: this.translocoService.selectTranslate("code_name_en", {}, "corpPatientBillingCode"),
							value: "english_name"
						},
						{
							id: "local_name",
							displayValue$: this.translocoService.selectTranslate("code_name_th", {}, "corpPatientBillingCode"),
							value: "local_name"
						},
						{
							id: "catalog_price",
							displayValue$: this.translocoService.selectTranslate("condition_price", {}, "corpPatientBillingCode"),
							value: "catalog_price"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("code_id", {}, "corpPatientBillingCode"),
				// @ts-ignore
				valueFieldPath: ["code_id"],
				fieldId: "code_id",
				sortable: true,
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("code_name_en", {}, "corpPatientBillingCode"),
				valueFieldPath: ["code_name_en"],
				fieldId: "english_name",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("code_name_th", {}, "corpPatientBillingCode"),
				valueFieldPath: ["code_name_th"],
				fieldId: "local_name",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("condition_price", {}, "corpPatientBillingCode"),
				valueFieldPath: ["catalog_price_name"],
				fieldId: "catalog_price_name",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpPatientBillingCode"),
				valueFieldPath: ["status"],
				fieldId: "status",
				cellTemplate: this.statusTemplate,
				width: "10%",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpPatientBillingCode"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date_input",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpPatientBillingCode"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.viewActionTemplate,
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadPatientBillingList();
	}
	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	isShowActiveList() {
		if (this.showIsActive.value) {
			this.pageConfig.is_active = 1;
		} else {
			delete this.pageConfig.is_active;
		}
		this.loadPatientBillingList();
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPatientBillingList();
	}

	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPatientBillingList();
	}

	openPatientBillingCreate() {
		this.router.navigate(["/corporate-management/patient-billing-code/create"]);
	}
	openBulkUpload() {}

	public onViewActionClick(row: any) {
		this.patientBillingWrapperServices
			.getPatientBillingItemById(row.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.itemViewComponent.viewModalData = response;
					this.itemViewComponent.showEdit = true;
					this.itemViewComponent.showDelete = false;
					this.itemViewComponent.toggleDrawer();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onEditClicked(data: CorpPatientBillingCodeViewModel) {
		this.router.navigateByUrl(`/corporate-management/patient-billing-code/update/${data.id}`);
	}

	public itemViewActionEvent(event: { actionType: string; viewModalData: any }) {
		if (event.actionType == "history-log") {
			//
		} else if (event.actionType == "edit") {
			//
		}
	}
}
