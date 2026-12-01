/* eslint-disable prettier/prettier */
/* eslint-disable @angular-eslint/no-empty-lifecycle-method */

import { Observable, of } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { MatSnackBar } from "@angular/material/snack-bar";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { Category } from "@shared/models/interfaces/http/IContents";
import { ContentsViewModel } from "@shared/models/view/contents.view";
import { CmsHttpService } from "@shared/services/local-services/http/cms-http.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { DialogService } from "../../core/services/dialog.service";
import { PopupDialogComponent } from "../../core/shared/popup-dialog/popup-dialog.component";

@Component({
	selector: "app-contents-list",
	templateUrl: "./contents-list.component.html",
	styleUrls: ["./contents-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }]
})
export class ContentsListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("contentsActionTemplate") contentsActionTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("categoryTemplate") categoryTemplate: TemplateRef<any>;

	errorHandlerConfig: any;
	isLoading = true;
	isFilterEmpty: boolean = true;
	totalItems$: Observable<number>;
	totalItems: number = 0;
	ContentsData: ContentsViewModel[] = [];
	columns: ITableColumn<ContentsViewModel>[] = [];
	filterConfig: Array<IFilterConfig> = [];
	filterCompactConfig: Array<IFilterConfig> = [];
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	selectedcategory: string[] = [];
	selectedstatus: number[] = [];
	selectedStatusLabels: string[] = [];
	filterCount: number = 0;
	isfilterOpen: boolean = false;
	statusOptions = [
		{ id: 1, label: "PUBLISHED" },
		{ id: 2, label: "SCHEDULED" },
		{ id: 3, label: "DRAFT" },
		{ id: 4, label: "EXPIRED" }
	];

	sessionFilterData: IFilterData;
	sessionFilterData2: IFilterData;
	listingTileEnum = ListingTileEnum;
	searchQuery: any;
	searchStartDate: any;
	searchEndDate: any;
	sortField: any;
	sortDiraction: any = "ASC";
	categoryOptions: Category[] = [];

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private dialogService: DialogService,
		private dialog: MatDialog,
		private ContentService: CmsHttpService,
		private snackBar: MatSnackBar
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	getMappedStatus(status: string): StatusEnum {
		switch (status.toUpperCase()) {
			case "SCHEDULED":
				return StatusEnum.info;
			case "DRAFT":
				return StatusEnum.major;
			case "PUBLISHED":
				return StatusEnum.success;
			case "EXPIRED":
				return StatusEnum.none;
			default:
				return StatusEnum.none; // fallback value
		}
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadContentList();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit() {
		this.getCategories();
		this.setDefaultPage(this.pageConfig);
		// this.checkPermissions();
		this.setFilterConfig();
		// this.checkForPreviousFilters();
	}

	onAddNewContentClick() {
		this.navigateFromListingWithPageState(this.router, ["add"], this.pageConfig.page, { relativeTo: this.route });
	}

	onViewContentClick(contentItem: ContentsViewModel) {
		console.log(contentItem.id);
		this.router.navigate(["edit", contentItem.id], { relativeTo: this.route });
	}

	onDeleteContentItem(row: any) {
		if (row.id) {
			const dialogRef = this.dialog.open(PopupDialogComponent, { panelClass: "popup-dialog" });
			dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
				if (result) {
					this.ContentService.deleteContentItem(row.id).pipe(this.pickFirstOrUntil()).subscribe({
						next:() => {
							this.snackBar.open("Delete successful!", "Close", {
								duration: 3000,
								verticalPosition: "top",
								horizontalPosition: "end"
							});
							this.ContentsData = this.ContentsData.filter(item => item.id !== row.id);
						},
					error:	error => {
							console.error("Error:", error);
						}
        });
				}
			});
		}
	}

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					items: [
						{
							id: "title",
							displayValue$: this.translocoService.selectTranslate("Content Title", {}, "cms"),
							value: "title"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];

		this.filterCompactConfig = [
			{
				name: FilterEnum.GROUP_DATE1,
				type: "group_date",
				isGroupControl: false,
				config: {
					changeType: "submit",
					displayType: "radio",
					label$: this.translocoService.selectTranslate("Publish date", {}, "cms"),
					items: [
						{
							id: "exactDate",
							value: "Exact Date",
							data: {
								label$: this.translocoService.selectTranslate("Exact Date", {}, "cms"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("Select Date")
							}
						},
						{
							id: "dateRange",
							value: "Date Range",
							data: {
								label$: this.translocoService.selectTranslate("Date Range", {}, "cms"),
								type: "date-range",
								dateRangePlaceholder: {
									startDate$: this.translocoService.selectTranslate("Start Date", {}, "cms"),
									endDate$: this.translocoService.selectTranslate("End Date", {}, "cms")
								}
							}
						}
					]
				} as IFilterGroupDateConfig
			}
		];
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadContentList();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.sortField = data.active;
		this.sortDiraction = data.direction.toUpperCase();
		this.loadContentList();
	}

	handleFilters(filterData: any) {
		console.log("filterData", filterData);
		const searchText = filterData.groupSelectSearch1.searchText;
		const ContentsSearchText = setNullIfEmpty(searchText);
		this.pageConfig.q.searches = {
			title: filterData.groupSelectSearch1.selectedItemId === "title" ? ContentsSearchText : null
		};
		this.searchQuery = this.pageConfig.q.searches.title;
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadContentList();
	}

	loadContentList() {
		this.isLoading = true;
		const page = this.pageConfig.page || 1;
		const pageSize = this.pageConfig.q.pageSize || DEFAULT_PAGE_SIZE;

		const queryParams = {
			status: "",
			startDate: this.searchStartDate,
			endDate: this.searchEndDate,
			query: this.searchQuery,
			category: "",
			field: this.sortField,
			direction: this.sortDiraction
		};

		if (this.selectedStatusLabels.length > 0) {
			queryParams.status = this.selectedStatusLabels.join(",");
		}

		if (this.selectedcategory.length > 0) {
			queryParams.category = this.selectedcategory.join(",");
		}

		this.ContentService.getContentItems(page, pageSize, queryParams).pipe(this.pickFirstOrUntil()).subscribe({
			next:(response: any) => {
				if (response.data.items && response.data.items.length > 0) {
					this.ContentsData = response.data.items.map((item: any) => ContentsViewModel.mapFromHttpModel(item));

					this.totalItems = response.data.pagination.total_items;
				} else {
					this.ContentsData = [];
					this.totalItems = 0;
				}
				this.isLoading = false;
			},
			error:(error: any) => {
				console.error("Failed to fetch content items:", error);
				this.isLoading = false;
			}
  	}	);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("ID", {}, "cms"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "3%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Title", {}, "cms"),
				valueFieldPath: ["title"],
				fieldId: "title",
				width: "25%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Category", {}, "cms"),
				valueFieldPath: ["category"],
				fieldId: "category",
				width: "15%",
				sortable: true,
				cellTemplate: this.categoryTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "cms"),
				valueFieldPath: ["status"],
				fieldId: "status",
				width: "10%",
				sortable: true,
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Create date", {}, "cms"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Publish date", {}, "cms"),
				valueFieldPath: ["publish_dated"],
				fieldId: "start_publish_date",
				width: "15%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Updated at", {}, "cms"),
				valueFieldPath: ["updated_at"],
				fieldId: "updated_at",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				width: "120px",
				cellTemplate: this.contentsActionTemplate,
				pinned: "right"
			}
		];
	}

	openDialog() {
		this.dialogService.openItemListDialog();
	}

	getCategories() {
		this.ContentService.getCategories().pipe(this.pickFirstOrUntil()).subscribe({
			next:(response: any) => {
				this.categoryOptions = response.data;
			},
			error:error => {
				console.error("Error:", error);
			}
  });
	}

	// Customize filter
	toggleFilter() {
		this.isfilterOpen = !this.isfilterOpen;
		this.getCategories();
	}

	ApplyFilter() {
		this.toggleFilter();
		this.loadContentList();
	}

	clearFilters(): void {
		this.selectedcategory = [];
		this.selectedstatus = [];
		this.selectedStatusLabels = [];
	}

	onStatusChange(status: any): void {
		const statusId = status.id;
		const index = this.selectedstatus.indexOf(statusId);
		if (index !== -1) {
			this.selectedstatus.splice(index, 1);
		} else {
			this.selectedstatus.push(statusId);
		}

		if (this.selectedstatus.length > 0) {
			this.selectedStatusLabels = this.selectedstatus.map((statusId: any) => {
				const selectedStatus = this.statusOptions.find((status: any) => status.id === statusId);
				return selectedStatus ? selectedStatus.label : "";
			});
		} else {
			this.selectedStatusLabels = [];
		}
	}

	onCategoryChange(category: Category): void {
		const categoryIndex = this.selectedcategory.indexOf(category.id);
		if (categoryIndex !== -1) {
			this.selectedcategory.splice(categoryIndex, 1);
		} else {
			this.selectedcategory.push(category.id);
		}
	}

	// Customize filter
}
