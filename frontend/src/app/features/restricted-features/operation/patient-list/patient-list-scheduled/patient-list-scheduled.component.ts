import { CalendarEvent } from "angular-calendar";
import { finalize } from "rxjs";

import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { formatLocalDate, formatLocalDateTime, getDifferenceBetweenTwoDateTime, getDifferenceBetweenTwoDates } from "@shared/functions/date.functions";
import { ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { ORRequestFilter } from "@shared/models/interfaces/filters/IOperationRequest";
import { IPatientJourneyV2 } from "@shared/models/interfaces/http/IAppointment";
import { IOrRoom } from "@shared/models/interfaces/http/IOrRoom";
import { ORReviewsViewModel } from "@shared/models/view/or-reviews.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { Room } from "@ui/schedule-calendar/model/schedule-calendar.model";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { ScheduledChecKInDialogComponent } from "./scheduled-chec-k-in-dialog/scheduled-chec-k-in-dialog.component";
import { ORScheduleStatusEnum } from "@shared/enums/or-request.enum";

@Component({
	selector: "app-patient-list-scheduled",
	templateUrl: "./patient-list-scheduled.component.html",
	styleUrls: ["./patient-list-scheduled.component.scss"]
})
export class PatientListScheduledComponent extends BaseComponent implements OnInit, AfterViewInit {
	public visitDateControl = new FormControl<string | null>(null);
	public roomFormControl: FormControl<number[]> = new FormControl();
	public showIsActive = new FormControl<boolean>(false);
	public isLoading = false;
	public isFilterEmpty: boolean = true;
	public isOperationTableList: boolean = true;
	public isScheduledCalendar: boolean = false;
	public totalItems: number = 0;
	public organizationID: string;
	public selectedRoomObj: Room;
	public columns: ITableColumn<ORReviewsViewModel>[] = [];
	public newEvents: CalendarEvent[] = [];
	public selectedRooms: Room[] = [];
	public buttonActiveColor: string = "bg-primary";
	public statusMapping = {
		pending: "yellow",
		scheduled: "primary",
		completed: "cyan",
		cancelled: "error"
	};

	public pageConfig: ORRequestFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		or_request_status: ["scheduled"]
	};

	public roomPageConfig: ICommonORFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "room_name"
	};

	triggerObs = false;
	isDateFilterApplied = false;
	data: any = [];
	public patientJourneyHistory: AutoCompleteOption<any>[] = [];
	public isPatientJourneyLoading: boolean = false;
	public patientJourneyByID: Array<IPatientJourneyV2> = [];
  public orScheduleStatusEnum = ORScheduleStatusEnum;

	constructor(
		private breadcrumpV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private matDialog: MatDialog,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private utilityService: UtilityService,
		private router: Router,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.setBreadcrumbV2();
		this.getEnumData();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadPatientOperationList();
		}, TABLE_LOAD_DELAY);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("operation", {}, "breadcrumb"),
					url: "operation/operation/patient-list/"
				},
				{
					label: this.translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
					url: "operation/operation/patient-list/"
				},
				{
					label: this.translocoService.selectTranslate("scheduled", {}, "breadcrumb"),
					url: "operation/operation/patient-list/scheduled"
				}
			]
		});
	}

	public iconForPriority: Map<string, string> = new Map(
		Object.entries({
			Normal: "priority-normal",
			Urgent: "priority-emergency",
			Emergency: "priority-emergency"
		})
	);

	public statusForPriority: Map<string, string> = new Map(
		Object.entries({
			Normal: "cyan",
			Urgent: "yellow",
			Emergency: "error"
		})
	);

	public aptStatusForPriority: Map<string, string> = new Map(
		Object.entries({
			scheduled: "primary",
			visited: "cyan",
			canceled: "error",
			missed: "accent",
			rescheduled: "yellow"
		})
	);

	private getEnumData() {
		let filters: any = {
			enum_type: EnumTypesApiEnum.OR_REQUEST_SCHEDULE_STATUS
		};

		this.sharedWrapperService
			.getEnumType(filters)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientJourneyHistory = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPatientOperationList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPatientOperationList();
	}

  public searchByPatientId(data: any) {
    this.pageConfig.search_in = "patient_id";
    this.pageConfig.search_text = data;
    this.loadPatientOperationList();
  }

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "operation"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				width: "8%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "operation"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				minWidth: "175px",
				show: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("type", {}, "operation"),
				valueFieldPath: ["patient_type"],
				fieldId: "patient_type",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("VN/AN", {}, "operation"),
				valueFieldPath: ["visit_no"],
				fieldId: "visit_no",
				width: "12%",
				formatter: (rowData: ORReviewsViewModel, colDef) => rowData.patient_type === "IPD" ? rowData.admission_number : rowData.visit_no,
			},
			{
				columnLabel: this.translocoService.selectTranslate("or_room", {}, "operation"),
				valueFieldPath: null,
				fieldId: "room_ids",
				width: "100px",
				minWidth: "100px",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("operation_name", {}, "operation"),
				valueFieldPath: ["operation"],
				fieldId: "operation",
				width: "150px",
				minWidth: "150px",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("operative_date", {}, "operation"),
				valueFieldPath: ["preferred_date"],
				fieldId: "preferred_date",
				width: "150px",
				minWidth: "150px",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("visitDate", {}, "operation"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				// cellTemplate: this.statusTemplate,
				width: "150px",
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("or_status", {}, "operation"),
				valueFieldPath: ["or_request_status"],
				fieldId: "or_request_status",
				// cellTemplate: this.noteTemplate,
				width: "5%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("or_apt_status", {}, "operation"),
				valueFieldPath: ["or_apt_status"],
				fieldId: "or_apt_status",
				// cellTemplate: this.noteTemplate,
				width: "5%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("station_ward", {}, "operation"),
				valueFieldPath: ["nurse_station_name"],
				fieldId: "station_ward",
				// cellTemplate: this.noteTemplate,
				width: "150px",
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("room_bed", {}, "operation"),
				// valueFieldPath: ["or_apt_status"],
				valueFieldPath: null,
				fieldId: "room_bed",
				// cellTemplate: this.noteTemplate,
				width: "150px",
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("surgeon_name", {}, "operation"),
				valueFieldPath: ["surgeon_name"],
				fieldId: "surgeon_name",
				// cellTemplate: this.noteTemplate,
				width: "100px",
				minWidth: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("request_number", {}, "operation"),
				valueFieldPath: ["id"],
				fieldId: "id",
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("payment_type", {}, "operation"),
				// valueFieldPath: ["id"],
				valueFieldPath: null,
				fieldId: "payment_type",
				minWidth: "150px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("severity", {}, "operation"),
				valueFieldPath: ["priority_status", "name"],
				fieldId: "priority_status",
				minWidth: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "operation"),
				valueFieldPath: null,
				fieldId: "action",
				width: "8%",
				// cellTemplate: this.reserveActionTemplate,
				class: "align-middle",
				pinned: "right"
			}
		];
	}

	public handleFilters(filterData: ORRequestFilter) {
		this.pageConfig = filterData;
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.loadPatientOperationList();
	}

	public onVisitDateChange(value: any) {
		if (this.pageConfig.preferred_date) {
			this.pageConfig.preferred_date.date = formatLocalDate(value ?? "", "DD-MM-YYYY");
		} else {
			this.pageConfig.preferred_date = {
				type: "exact",
				date: formatLocalDate(this.visitDateControl.value ?? "", "DD-MM-YYYY")
			};
		}
		this.loadPatientOperationList();
	}

	public onVisitDateReset() {
		delete this.pageConfig.preferred_date;
		this.loadPatientOperationList();
	}

	public loadPatientOperationList() {
		this.isLoading = true;

		this.orPatientListWrapperService
			.getAllORReviewsList(this.pageConfig)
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

	public onOpenOperationTableList() {
		this.isOperationTableList = true;
		this.buttonActiveColor = this.isOperationTableList ? "bg-primary" : "";
		this.isScheduledCalendar = false;
	}

	public onOpenOperationScheduledCalender() {
		this.isScheduledCalendar = true;
		this.buttonActiveColor = this.isScheduledCalendar ? "bg-primary" : "";
		this.isOperationTableList = false;
	}

	public onViewPatientOperationList(data: any) {}

	public getPatientJourney(id: number) {
		this.isPatientJourneyLoading = true;
		this.orPatientListWrapperService.getPatientJourney(id).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				this.patientJourneyByID = res;
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data),
			complete: () => (this.isPatientJourneyLoading = false)
		});
	}

	getPatientJourneyStatus(status: string | any) {
		let journeyData = this.patientJourneyByID.find(item => item.name === status);
		return !!journeyData;
	}

	getPatientJourneyTime(status: string | any) {
		let journeyData = this.patientJourneyByID.find(item => item.name === status);
		if (journeyData?.updated_at) {
			return formatLocalDateTime(journeyData?.updated_at ?? "", "DD-MM-YYYY, hh:mm a");
		} else {
			return "";
		}
	}

	public handleNewEvent(event: CalendarEvent) {
		const startDate = formatLocalDateTime(event.start, "YYYY-MM-DD");
		const startDateTime = formatLocalDateTime(event.start, "YYYY-MM-DD HH:mm");
		const endDateTime = formatLocalDateTime(event.end ?? event.start, "YYYY-MM-DD HH:mm");
		const startTime = formatLocalDateTime(event.start, "HH:mm");

		const minDiff = getDifferenceBetweenTwoDateTime(endDateTime, startDateTime, "m");

		const hours = Math.floor(minDiff / 60);
		const minutes = minDiff % 60;

		const formattedDiff = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;

		this.selectedRoomObj = event.meta.room;
	}

	public roomSelectionChanged(selectedData: Array<AutoCompleteOption<IOrRoom>> | AutoCompleteOption<IOrRoom>) {
		if (Array.isArray(selectedData)) {
			this.selectedRooms = selectedData.map(row => ({ id: row.id, name: row.value as string }));
		}
	}

	public getRoomsAPI = (pageConfig: ICommonORFiltersV2) => {
		return this.opdWrapperService.getORRoomList(pageConfig);
	};

	public onOpenCheckInDialog(data: ORReviewsViewModel) {
		const checkInDialog = this.matDialog.open(ScheduledChecKInDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH,
			data: {
				checkInData: data,
				patientJourneyHistory: this.patientJourneyHistory
			}
		});

		checkInDialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe((res: any) => {
				this.loadPatientOperationList();
			});
	}

	public getRoomsNames(rowData: ORReviewsViewModel): string {
		const roomData = rowData.room_ids.map(room => room.room_info.room_name);
		return roomData.toString() ?? "";
	}

	viewClicked(id: number, patientId: string, visitId: string) {
    let queryParams = { type: 'scheduled', visitId: visitId };
    let queryString = new URLSearchParams(queryParams).toString();
		this.router.navigateByUrl(`/operation/operation/patient-list/request/${id}/view/${patientId}?${queryString}`);
	}
}
