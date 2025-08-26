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
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CorpDrugInteractionWrapperService } from "@shared/services/local-services/wrapper/corp-drug-interaction-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { DrugInteractionViewComponent } from "../drug-interaction-view/drug-interaction-view.component";

@Component({
	selector: "app-drug-interaction-list",
	templateUrl: "./drug-interaction-list.component.html",
	styleUrls: ["./drug-interaction-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpDrugInteraction" }]
})
export class DrugInteractionListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("itemViewComponent") itemViewComponent: DrugInteractionViewComponent;

	public isLoading = true;
	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 2;
	public sessionFilterData: IFilterData;
	public columns: ITableColumn<any>[] = [];
	public filterConfig: Array<IFilterConfig> = [];
	public isFilterEmpty: boolean = true;
	public listingTileEnum = ListingTileEnum;
	public showIsActive = new FormControl<boolean>(false);
	public statusEnum = StatusEnum;
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_DRUG_INTERACTION);

	public itemList: any[] = [];

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private wrapperService: CorpDrugInteractionWrapperService,
		private router: Router
	) {
		super();
	}

	ngOnInit(): void {
		this.setFilterConfig();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadList();
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	loadList() {
		this.isLoading = true;
		this.wrapperService
			.getAllItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response?.total_elements ?? 0;
					this.itemList = response?.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("drug_interaction", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("pharmacy", {}, "breadcrumb"),
					url: "/corporate-management/drug-interaction"
				},
				{
					label: this.translocoService.selectTranslate("drug_interaction", {}, "breadcrumb"),
					url: "/corporate-management/drug-interaction"
				}
			]
		});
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
							id: "drug_interaction_id",
							displayValue$: this.translocoService.selectTranslate("interaction_id", {}, "corpDrugInteraction"),
							value: "drug_interaction_id"
						},
						{
							id: "drug_item_id_a_obj",
							displayValue$: this.translocoService.selectTranslate("item_name_one_en", {}, "corpDrugInteraction"),
							value: "drug_item_id_a_obj"
						},
						{
							id: "drug_item_id_b_obj",
							displayValue$: this.translocoService.selectTranslate("item_name_two_en", {}, "corpDrugInteraction"),
							value: "drug_item_id_b_obj"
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
				columnLabel: this.translocoService.selectTranslate("interaction_id", {}, "corpDrugInteraction"),
				// @ts-ignore
				valueFieldPath: ["drug_interaction_id"],
				fieldId: "drug_interaction_id",
				sortable: true,
				width: "14%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_one", {}, "corpDrugInteraction"),
				valueFieldPath: ["drug_item_id_a", "item_id"],
				fieldId: "item_id_a",
				sortable: true,
				width: "8%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name_one_th", {}, "corpDrugInteraction"),
				valueFieldPath: ["drug_item_id_a", "item_name"],
				fieldId: "item_name_a",
				sortable: true,
				width: "17%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id_two", {}, "corpDrugInteraction"),
				valueFieldPath: ["drug_item_id_b", "item_id"],
				fieldId: "item_id_b",
				sortable: true,
				width: "8%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_name_two_th", {}, "corpDrugInteraction"),
				valueFieldPath: ["drug_item_id_b", "item_name"],
				fieldId: "item_name_b",
				sortable: true,
				width: "17%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("interaction_type", {}, "corpDrugInteraction"),
				valueFieldPath: ["drug_interaction_type"],
				fieldId: "drug_interaction_type",
				sortable: true,
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "corpDrugInteraction"),
				valueFieldPath: ["drug_severity", "severity_type"],
				fieldId: "severity",
				sortable: true,
				width: "7%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpDrugInteraction"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				width: "7%",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpDrugInteraction"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "14%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpDrugInteraction"),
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
		this.loadList();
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
		this.loadList();
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadList();
	}

	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadList();
	}

	openCreate() {
		this.router.navigate(["/corporate-management/drug-interaction/create"]);
	}
	openBulkUpload() {}

	public onViewActionClick(row: any) {
		this.itemViewComponent.viewModalData = row;
		this.itemViewComponent.showEdit = true;
		this.itemViewComponent.showDelete = false;
		this.itemViewComponent.toggleDrawer();
	}

	public onEditClicked(data: any) {
		this.router.navigateByUrl(`/corporate-management/drug-interaction/${data.id}`);
	}

	public itemViewActionEvent(event: { actionType: string; viewModalData: any }) {
		if (event.actionType == "history-log") {
			//
		} else if (event.actionType == "edit") {
			this.onEditClicked(event.viewModalData);
		}
	}
}
