import { finalize, Subject } from "rxjs";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { OrAppointmentStatusComponent } from "@shared/components/wrapper/or-request/or-appointment-status/or-appointment-status.component";
import { OrRequestStatusComponent } from "@shared/components/wrapper/or-request/or-request-status/or-request-status.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, MAX_MODAL_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { ORRequestStatusEnum } from "@shared/enums/or-request.enum";
import { PriorityIcon } from "@shared/enums/priority.enum";
import { formatLocalDateTime, parseDate } from "@shared/functions/date.functions";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions/utility.functions";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { OpdHttpService } from "@shared/services/local-services/http/opd-http.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipComponent } from "@ui/chips/chip/chip.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { IconComponent } from "@ui/icon/icon.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { OrReviewsViewDetailComponent } from "../or-reviews-view-detail/or-reviews-view-detail.component";
import { OrReviewsViewNoteComponent } from "../or-reviews-view-note/or-reviews-view-note.component";

import { OrReviewComboFilter } from "./or-reviews-list-tem-helper";

@Component({
	selector: "app-or-reviews-list",
	templateUrl: "./or-reviews-list.component.html",
	styleUrls: ["./or-reviews-list.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }, OpdHttpService, OpdWrapperService],
	imports: [
		CommonModule,
		TranslocoModule,
		ErrorHandlerComponent,
		PageFiltersComponent,
		FiltersComboComponent,
		ButtonComponent,
		IconComponent,
		GenericTableModule,
		ChipComponent,
		ChipStatusComponent,
		MatMenuModule,
		OrReviewsViewDetailComponent,
		IsEmptyPipe,
		DeleteDialogWrapperComponent,
		OrAppointmentStatusComponent,
		OrRequestStatusComponent
	]
})
export class OrReviewsListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("ORReviewstatusTemplate") ORReviewstatusTemplate!: TemplateRef<any>;
	@ViewChild("surgerynotetemplate") surgerynotetemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("OrReviewsViewDetailComponent") OrReviewsViewDetailComponent: OrReviewsViewDetailComponent;
	@ViewChild("viewnotetemplate") viewnotetemplate!: TemplateRef<any>;

	@Input({ required: true }) patientUUID: string;
  @Input() isViewMode: boolean = false;
	@Output() updateORRequestFromReview: EventEmitter<any> = new EventEmitter();
	@Input() orReviewListAPIListener$: Subject<{ callAPI: boolean }>;
	@Output() printClicked: EventEmitter<any> = new EventEmitter<any>();

	public isLoading = true;
	public pageConfig: any = {
		page: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.OPD_NURSE_OR_REVIEWS);
	public showIsActive = new FormControl<boolean>(false);
	public statusEnum = StatusEnum;

	public sessionFilterData: IFilterData;
	public isFilterEmpty: boolean = true;
	public listingTileEnum = ListingTileEnum;
	public resetBtnFilter = { value: false };
	public activeFilter: IFiltersComboConfig = {} as any;
	public isViewOnly: boolean = false;

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	public filterConfig: Array<IFilterConfig> = [];
	public columns: ITableColumn<ORReviewsViewModel>[] = [];
	public ORreviewsItemList: ORReviewsViewModel[] = [];
	public filtersComboList: IFiltersComboConfig[] = [];
	public ReqStatusEnum = ReqStatus;
	public ORRequestStatusEnum = ORRequestStatusEnum;

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private ORReviewComboFilter: OrReviewComboFilter,
		private matDialog: MatDialog,
		private activatedRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit(): void {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"] || this.isViewMode;
		this.setFilterConfig();
		this.orReviewListAPIListener$.pipe(this.pickUntil()).subscribe(res => {
			if (res.callAPI) this.loadORreviewsItemList();
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setComboFilterConfig();
			this.loadORreviewsItemList();
		}, TABLE_LOAD_DELAY);
	}

	public setComboFilterConfig() {
		this.filtersComboList = [
			this.ORReviewComboFilter.dateTypeFilter,
			this.ORReviewComboFilter.OrReviewStatusFilter,
			this.ORReviewComboFilter.OrReviewSeverityFilter,
			this.ORReviewComboFilter.OrReviewTypeFilter,
			this.ORReviewComboFilter.OrReviewAptStatusFilter
		];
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
							id: "visit_no",
							displayValue$: this.translocoService.selectTranslate("VN/AN", {}, "opd"),
							value: "visit_no"
						},
						{
							id: "operation",
							displayValue$: this.translocoService.selectTranslate("operation", {}, "opd"),
							value: "operation"
						},
						{
							id: "surgeon_name",
							displayValue$: this.translocoService.selectTranslate("surgeon_name", {}, "opd"),
							value: "surgeon_name"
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
				columnLabel: this.translocoService.selectTranslate("Date & Time", {}, "opd"),
				valueFieldPath: ["preferred_date"],
				fieldId: "preferred_date",
				sortable: true,
				formatter(rowData, colDef) {
					let formattedData = `${rowData.preferred_date}, ${rowData.preferred_time}`;
					return parseDate(formattedData, "DD-MM-YYYY, hh:mm a", "DD-MM-YYYY HH:mm");
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("VN/AN", {}, "opd"),
				valueFieldPath: ["visit_no"],
				fieldId: "visit_no",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("operation_name", {}, "opd"),
				valueFieldPath: ["operation"],
				fieldId: "operation",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("request_type", {}, "opd"),
				valueFieldPath: ["or_request_type", "name"],
				fieldId: "or_request_type"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Severity", {}, "opd"),
				valueFieldPath: ["priority_status", "name"],
				fieldId: "priority_status",
				cellTemplate: this.ORReviewstatusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("surgeon_name", {}, "opd"),
				valueFieldPath: ["surgeon_name"],
				fieldId: "surgeon_name",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("request_status", {}, "opd"),
				valueFieldPath: ["or_request_status"],
				fieldId: "or_request_status"
			},
			{
				columnLabel: this.translocoService.selectTranslate("apt_status", {}, "opd"),
				valueFieldPath: ["or_apt_status"],
				fieldId: "or_apt_status",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("View note", {}, "opd"),
				valueFieldPath: null,
				fieldId: "view_note",
				cellTemplate: this.viewnotetemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Action", {}, "opd"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.viewActionTemplate,
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
		this.pageConfig = defaultKeys;
	}

	loadORreviewsItemList() {
		this.isLoading = true;
		this.pageConfig.patient_uuid = this.patientUUID;
		this.opdWrapperService
			.getAllORReviewsList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response?.total_elements ?? 0;
					this.ORreviewsItemList = response?.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadORreviewsItemList();
	}

	public handleComboFilters(filterData: any) {
		this.formatComboFilterParams(filterData);
		this.loadORreviewsItemList();
	}

	private formatComboFilterParams(filtersData: any) {
		if (filtersData.startDate?.selectedItemId == "exactDate") {
			this.pageConfig.preferred_date = {
				type: "exact",
				date: filtersData.startDate?.selectedDate
					? formatLocalDateTime(filtersData.startDate?.selectedDate, "DD-MM-YYYY")
					: ""
			};
		} else if (filtersData.startDate?.selectedItemId == "dateRange") {
			this.pageConfig.preferred_date = {
				type: "range",
				date_from: filtersData.startDate?.selectedDateRange
					? formatLocalDateTime(filtersData.startDate?.selectedDateRange?.begin, "DD-MM-YYYY")
					: "",
				date_to: filtersData.startDate?.selectedDateRange?.end
					? formatLocalDateTime(filtersData.startDate?.selectedDateRange?.end, "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.preferred_date;
		}
		if (filtersData.or_request_status) {
			const checkedOrRequestIds = filtersData.or_request_status
				.filter((item: any) => item.checked)
				.map((item: any) => item.label);
			this.pageConfig.or_request_status = checkedOrRequestIds;
		} else {
			delete this.pageConfig.or_request_status;
		}
		if (filtersData.or_apt_status) {
			const checkedOrRequestAptIds = filtersData.or_apt_status
				.filter((item: any) => item.checked)
				.map((item: any) => item.label);
			this.pageConfig.or_apt_status = checkedOrRequestAptIds;
		} else {
			delete this.pageConfig.or_apt_status;
		}

		if (filtersData.or_request_apt_type) {
			const checkedOrRequestAptTypeIds = filtersData.or_request_apt_type
				.filter((item: any) => item.checked)
				.map((item: any) => item.label);
			this.pageConfig.or_request_apt_type = checkedOrRequestAptTypeIds;
		} else {
			delete this.pageConfig.or_request_apt_type;
		}

		if (filtersData.priority_status) {
			const checkedOrRequestPriorityIds = filtersData.priority_status
				.filter((item: any) => item.checked)
				.map((item: any) => item.label.toLowerCase());
			this.pageConfig.priority_status = checkedOrRequestPriorityIds;
		} else {
			delete this.pageConfig.priority_status;
		}
	}

	isDateFilterApplied = false;

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	handleIsFilterEmpty(data: boolean) {
		this.isFilterEmpty = data;
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadORreviewsItemList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadORreviewsItemList();
	}

	openORreviewsItemCreate() {
		throw new Error("Method not implemented.");
	}

	onEditClicked(row: ORReviewsViewModel) {
		this.OrReviewsViewDetailComponent.viewModalData = row;
		this.OrReviewsViewDetailComponent.isEditMode = true;
		this.OrReviewsViewDetailComponent.toggleDrawer();
	}

	onViewActionClick(data: ORReviewsViewModel) {
		this.OrReviewsViewDetailComponent.viewModalData = data;
		this.OrReviewsViewDetailComponent.toggleDrawer();
		this.OrReviewsViewDetailComponent.isEditMode = false;
		this.OrReviewsViewDetailComponent.updateCoSurgeonsList();
    if (this.isViewOnly) this.OrReviewsViewDetailComponent.isViewOnly = true;
	}

	public orReviewViewActionEvent(event: { actionType: string; viewModalData: ORReviewsViewModel; payload?: any }) {
		this.OrReviewsViewDetailComponent.toggleDrawer();
		if (event.actionType == "INFO_EDIT") {
			this.onEditClicked(event.viewModalData);
		} else if (event.actionType == "UPDATE_OR_REQUEST") {
			this.emitORRequestUpdate(event.payload);
		}
	}

	downloadFile() {
		throw new Error("Method not implemented.");
	}

	getAptStatus(row: any) {
		let status;
		switch (row.or_apt_status) {
			case AptStatus.Scheduled:
				status = { text: "Scheduled", status: StatusEnum.schedule };
				break;
			case AptStatus.Rescheduled:
				status = { text: "Rescheduled", status: StatusEnum.reschedule };
				break;
			case AptStatus.Visited:
				status = { text: "Visited", status: StatusEnum.cyan };
				break;
			case AptStatus.Canceled:
				status = { text: "Canceled", status: StatusEnum.cancel };
				break;
			case AptStatus.WaitingList:
				status = { text: "Waiting List", status: StatusEnum.neutral };
				break;
			case AptStatus.Missed:
				status = { text: "Missed", status: StatusEnum.accent };
				break;
			// ... handle other statuses
			default:
				status = { text: "No APt.", status: StatusEnum.none };
		}
		return status;
	}

	getReqStatus(row: any) {
		let status;
		switch (row.or_request_status) {
			case ReqStatus.Scheduled:
				status = { text: "Scheduled", icon: "schedule", status: StatusEnum.schedule };
				break;
			case ReqStatus.Pending:
				status = { text: "Pending", icon: "hourglass_empty", status: StatusEnum.yellow };
				break;
			case ReqStatus.Canceled:
				status = { text: "Canceled", icon: "cancel", status: StatusEnum.cancel };
				break;
			// ... handle other statuses
			default:
				status = { text: "Unknown", icon: "status", status: StatusEnum.none };
		}
		return status;
	}

	getServrtity(row: any) {
		let status;
		switch (row.priority_status.name) {
			case "Elective":
				status = { text: "Elective", icon: PriorityIcon.NORMAL, status: StatusEnum.cyan };
				break;
			case "Urgent":
				status = { text: "Urgent", icon: PriorityIcon.URGENT, status: StatusEnum.yellow };
				break;
			case "Emergency":
				status = { text: "Emergency", icon: PriorityIcon.EMERGENCY, status: StatusEnum.cancel };
				break;
			default:
				status = { text: row.priority_status.name, icon: "status", status: StatusEnum.none };
		}
		return status;
	}

	private emitORRequestUpdate(payload: any) {
		this.updateORRequestFromReview.emit(payload);
	}

	public deleteClicked(orRequestId: number) {
		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					icon: "warning-circle",
					status: "danger",
					description: this.translocoService.selectTranslate("once_deleted_data_cannot_recovered", {}, "shared"),
					title: this.translocoService.selectTranslate("delete_entry", {}, "shared"),
					deleteActionCallback: () => this.deleteORRequest(orRequestId)
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	deleteORRequest(id: any) {
		this.opdWrapperService
			.deleteORRequest(id)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.matDialog.closeAll();
					this.loadORreviewsItemList();
					const message = this.translocoService.translate("deleted_successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(message);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onViewNote(data: ORReviewsViewModel, event: MouseEvent) {
		event.preventDefault();

		const dialogRef = this.matDialog.open(OrReviewsViewNoteComponent, {
			width: MAX_MODAL_WIDTH,
			hasBackdrop: true,
			data
		});

		dialogRef.afterClosed().subscribe(result => {
			console.log(`Dialog closed`);
		});
	}

	public onPrintORRequest(row: any) {
		this.printClicked.emit(row);
	}
}

export enum AptStatus {
	WaitingList = "waiting list",
	Scheduled = "scheduled",
	Rescheduled = "rescheduled",
	Visited = "visited",
	Missed = "missed",
	Canceled = "cancelled"
}

export enum ReqStatus {
	Scheduled = "scheduled",
	Pending = "pending",
	Canceled = "cancelled"
}
