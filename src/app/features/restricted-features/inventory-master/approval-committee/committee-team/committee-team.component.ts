import { finalize, take } from "rxjs";

import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { MAIN_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { InventoryMasterApprovalCommitteeTeamsViewModel } from "@shared/models/view/inventory-master-approval-committee-teams.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterApprovalCommitteeWrapperService } from "@shared/services/local-services/wrapper/inventory-master-approval-committee-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { CreateTeamComponent } from "../shared/create-team/create-team.component";

@Component({
	selector: "app-committee-team",
	templateUrl: "./committee-team.component.html",
	styleUrls: ["./committee-team.component.scss"]
})
export class CommitteeTeamComponent extends BaseComponent implements OnInit {
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.APPROVAL_COMMITTEE_MEMBER_LIST);
	public listingTileEnum = ListingTileEnum;
	public isLoading: boolean;
	public totalItems: number;
	public pageNumber: number;

	public filterConfig: Array<IFilterConfig> = [];
	public sessionFilterData: IFilterData;
	public isFilterEmpty: boolean = true;

	public pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public columns: any | ITableColumn<InventoryMasterApprovalCommitteeTeamsViewModel>[] = [];
	public teamStaffList: InventoryMasterApprovalCommitteeTeamsViewModel[];

	constructor(
		public dialog: MatDialog,
		public activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private sharedWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private cdr: ChangeDetectorRef,
		private breadcrumbV2: BreadcrumbV2Helper,
		private matDialog: MatDialog,
		private inventoryMasterApprovalCommitteeWrapperService: InventoryMasterApprovalCommitteeWrapperService,
		private router: Router
	) {
		super();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
			this.loadTeamsList();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit(): void {
		this.setFilterConfig();

		this.activatedRoute.queryParams.pipe(take(1)).subscribe(params => {
			if (params["openDialog"] === "true") {
				this.onAddNew({});
				this.router.navigate([], {
					relativeTo: this.activatedRoute,
					queryParams: { openDialog: null },
					queryParamsHandling: "merge"
				});
			}
		});
	}

	handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadTeamsList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this.pageConfig);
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
							id: "id",
							displayValue$: this.translocoService.selectTranslate("team_id", {}, "inventoryMasterApprovalCommittee"),
							value: "id"
						},
						{
							id: "name",
							displayValue$: this.translocoService.selectTranslate("team_name", {}, "inventoryMasterApprovalCommittee"),
							value: "name"
						},
						{
							id: "member_name",
							displayValue$: this.translocoService.selectTranslate(
								"team_member",
								{},
								"inventoryMasterApprovalCommittee"
							),
							value: "member_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	loadTeamsList() {
		this.isLoading = true;
		this.inventoryMasterApprovalCommitteeWrapperService
			.getApprovalCommitteeTeamList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.teamStaffList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	mapTeamMembersToChips(users: any[]): { id: string; value: string }[] | null {
		if (!users || users.length === 0) return null;

		const mappedUsers = users.map(member => {
			const id = member.user_info && member.user_info.id ? member.user_info.id.toString() : "-";
			const name = member.user_info && member.user_info.name ? member.user_info.name : "-";
			return { id, value: name };
		});

		return mappedUsers;
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("team_id", {}, "inventoryMasterApprovalCommittee"),
				valueFieldPath: ["id"],
				fieldId: "id",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("team_name", {}, "inventoryMasterApprovalCommittee"),
				valueFieldPath: ["name"],
				fieldId: "name",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("team_member", {}, "inventoryMasterApprovalCommittee"),
				valueFieldPath: ["users"],
				fieldId: "users",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("cost_center", {}, "inventoryMasterApprovalCommittee"),
				valueFieldPath: ["cost_center"],
				fieldId: "cost_center",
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
		this.loadTeamsList();
	}
	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadTeamsList();
	}

	onAddNew(row: any) {
		this.matDialog
			.open(CreateTeamComponent, {
				autoFocus: false,
				width: "900px",
				data: row
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
						// load
						this.loadTeamsList();
					}
				}
			});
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

	deleteTeam = (id: number) => {
		return this.inventoryMasterApprovalCommitteeWrapperService.deleteCommitteeTeamById(id);
	};

	openDeleteModal(data: any) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					icon: "decline-status",
					description: this.translocoService.selectTranslate(
						"Are you sure you want to delete the: " + data.name,
						{},
						"inventoryMasterApprovalCommittee"
					),
					title: this.translocoService.selectTranslate("Delete", {}, "inventoryMasterApprovalCommittee"),
					deleteActionCallback: () => this.deleteTeam(data.id),
					successMsg: this.translocoService.translate(
						"Team delete successfully",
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
						this.loadTeamsList();
					}
				}
			});
	}
}
