import { finalize } from "rxjs";

import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IApprovalCommiteeMemberFilters } from "@shared/models/interfaces/filters/IApprovalCommiteeMemberFilters";
import { InventoryMasterApprovalCommitteeMemberViewModel } from "@shared/models/view/inventory-master-approval-committee-member.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterApprovalCommitteeWrapperService } from "@shared/services/local-services/wrapper/inventory-master-approval-committee-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { AddEmployeeComponent } from "../shared/add-employee/add-employee.component";

@Component({
	selector: "app-committee-member",
	templateUrl: "./committee-member.component.html",
	styleUrls: ["./committee-member.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterApprovalCommittee" }]
})
export class CommitteeMemberComponent extends BaseComponent implements OnInit {
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.APPROVAL_COMMITTEE_MEMBER_LIST);
	public listingTileEnum = ListingTileEnum;
	public isLoading: boolean;
	public totalItems: number;
	public pageNumber: number;

	public filterConfig: Array<IFilterConfig> = [];
	public sessionFilterData: IFilterData;
	public isFilterEmpty: boolean = true;
	public resetBtnFilter = { value: false };

	public pageConfig: IApprovalCommiteeMemberFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public columns: ITableColumn<InventoryMasterApprovalCommitteeMemberViewModel>[] = [];
	public staffList: InventoryMasterApprovalCommitteeMemberViewModel[];

	constructor(
		public dialog: MatDialog,
		public activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private cdr: ChangeDetectorRef,
		private breadcrumbV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
		private inventoryMasterApprovalCommitteeWrapperService: InventoryMasterApprovalCommitteeWrapperService
	) {
		super();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
			this.loadCommittee();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit(): void {
		this.setFilterConfig();
	}

	handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadCommittee();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	handleFiltersReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on,
			search_text: this.pageConfig.search_text,
			is_active: 1
		};
		this.pageConfig = defaultKeys;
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
							id: "name",
							displayValue$: this.translocoService.selectTranslate(
								"search_in_staff_name",
								{},
								"inventoryMasterApprovalCommittee"
							),
							value: "name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	loadCommittee() {
		this.isLoading = true;
		this.inventoryMasterApprovalCommitteeWrapperService
			.getApprovalCommitteeMembersList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.staffList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("employee_name", {}, "inventoryMasterApprovalCommittee"),
				//@ts-ignore
				valueFieldPath: ["name"],
				fieldId: "name",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("role", {}, "inventoryMasterApprovalCommittee"),
				//@ts-ignore
				valueFieldPath: ["role"],
				fieldId: "role",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "inventoryMasterApprovalCommittee"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadCommittee();
	}
	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadCommittee();
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inv", {}, "inventoryMasterApprovalCommittee"),
			items: [
				{
					label: this.translocoService.selectTranslate("ac", {}, "inventoryMasterApprovalCommittee"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}`
				}
			]
		});
	}

	onAddNew() {
		const dialogRef = this.matDialog.open(AddEmployeeComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH
			// data: {}
		});
		dialogRef.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(result => {
			this.loadCommittee();
		});
	}

	deleteMember = (id: number) => {
		return this.inventoryMasterApprovalCommitteeWrapperService.deleteCommitteeMemberById(id);
	};

	openDeleteModal(data: any) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					icon: "decline-status",
					description: this.translocoService.selectTranslate(
						"Are you sure you want to delete: " + data.name,
						{},
						"inventoryMasterApprovalCommittee"
					),
					title: this.translocoService.selectTranslate("Delete", {}, "inventoryMasterApprovalCommittee"),
					deleteActionCallback: () => this.deleteMember(data.id),
					successMsg: this.translocoService.translate(
						"Member deleted successfully",
						{},
						"inventoryMasterApprovalCommittee"
					),
					confirmIcon: "cancel",
					cancelConfig: {
						haveCancelIcon: false,
						cancelText: "Dismiss",
						cancelColorbtn: "neutral"
					}
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						this.loadCommittee();
					}
				}
			});
	}
}
