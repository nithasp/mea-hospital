import { CalendarEvent, CalendarView } from "angular-calendar";
import { finalize, forkJoin } from "rxjs";

import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DIALOG_WIDTH_XL, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { getUTCDate, parseDate, setValuetoObject } from "@shared/functions";
import { ISchedulePlanFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { NurseStationViewModel } from "@shared/models/view/nurse-station.view";
import { ScheduleMasterStaffViewModel } from "@shared/models/view/schedule-master-staff.view";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { CalendarEventHelper } from "@ui/shared-resources/class/calendar-event.class";

import { OffDutyDialogComponent } from "../../shared/off-duty-dialog/off-duty-dialog.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ScheduleSlotPatientListComponent } from "../../shared/schedule-slot-patient-list/schedule-slot-patient-list.component";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";
import { CreateScheduleComponent } from "../../shared/create-schedule/create-schedule.component";
import { ViewScheduleComponent } from "../../shared/view-schedule/view-schedule.component";
import { ScheduleListComponent } from "../../shared/schedule-list/schedule-list.component";
import { EditSchedulePlanComponent } from "../../shared/edit-schedule-plan/edit-schedule-plan.component";
import { ScheduleMasterScheduleViewModel } from "@shared/models/view/schedule-master-schedule.view";
import { ViewScheduleMasterComponent } from "../../shared/view-schedule-master/view-schedule-master.component";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { HolidayStatusEnum } from "@shared/enums/holidayStatus.enum";
import { HolidayViewModel } from "@shared/models/view/holiday.view";

@Component({
	selector: "app-station-schedule-details",
	templateUrl: "./station-schedule-details.component.html",
	styleUrls: ["./station-schedule-details.component.scss"]
})
export class StationScheduleDetailsComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("createScheduleComponent") createScheduleComponent: CreateScheduleComponent;
	@ViewChild("ViewScheduleComponent") ViewScheduleComponent: ViewScheduleComponent;
	@ViewChild("scheduleListComponent") scheduleListComponent: ScheduleListComponent;
	@ViewChild("EditSchedulePlanComponent") EditSchedulePlanComponent: EditSchedulePlanComponent;
	@ViewChild("ViewScheduleMasterComponent") ViewScheduleMasterComponent: ViewScheduleMasterComponent;

	public showNoteTextArea = false;
	public isLoading: boolean = false;
	public isStation: boolean = false;
	public isBannerLoading: boolean = true;
	public staffNoteControl: FormControl<string> = new FormControl();
	public eventData: CalendarEvent<ScheduleMasterStaffViewModel | HolidayViewModel>[] = [];
	public stationDetails: NurseStationViewModel = {} as NurseStationViewModel;
	public companyDetails: CompanyViewModel;
	public pageConfig: ISchedulePlanFilters = {};
	public stationId: string;
	public id = 0;

	public tabInfo = [
		{
			id: "total",
			title: this.translocoService.selectTranslate("total_appointment", {}, "scheduleMaster"),
			count: 0,
			icon: "date-range",
			iconClass: "!bg-primary-500"
		},
		{
			id: "confirmed",
			title: this.translocoService.selectTranslate("confirmed_appointment", {}, "scheduleMaster"),
			count: 0,
			icon: "check",
			iconClass: "!bg-cyan-500"
		},
		{
			id: "cancelled",
			title: this.translocoService.selectTranslate("canceled_appointment", {}, "scheduleMaster"),
			count: 0,
			icon: "cancel",
			iconClass: "!bg-warn-500"
		}
	];
	public calenderInitialView: CalendarView = CalendarView.Week;
	public isEdit: boolean = false;
	public scheduleViewModal: ScheduleAppointmentViewModal;
	private holidayPageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: 150
		},
		page: 1
	};

	constructor(
		private breadcrumpV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private activatedRoute: ActivatedRoute,
		private matDialog: MatDialog,
		private utilityService: UtilityService,
		private scheduleMasterWrapperService: ScheduleMasterWrapperService,
		private autoCompleteService: AutocompleteService,
		private _generalAdminWrapperService: GeneralAdminWrapperService
	) {
		super();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setPageConfig();
		}, TABLE_LOAD_DELAY);
	}

	ngOnInit(): void {
		this.getHolidayStatus();
		this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
			this.stationId = params["id"];
		});

		this.setBreadcrumbV2();
		this.getSummaryCount();
	}

	private setPageConfig() {
		this.pageConfig.is_active = 1;
		if (this.stationDetails) {
			this.pageConfig.station_uuid = this.stationDetails.idUlid;
			this.pageConfig.department_uuid = this.stationDetails.departmentId;

			setValuetoObject(this.holidayPageConfig, "q.filters.organizationIdUlid", this.stationDetails.organizationIdUlid);
			setValuetoObject(this.holidayPageConfig, "q.filters.institutes", [this.stationDetails.institutionId]);
		}
	}

	public staffBannerResponse(resp: { compantDetails: CompanyViewModel; stationDetails: NurseStationViewModel }) {
		this.companyDetails = resp.compantDetails;
		this.stationDetails = resp.stationDetails;

		this.setPageConfig();

		this.isBannerLoading = false;

		this.loadAppointmentsAndHolidays();
	}

	private getScheduledAppointmentList() {
		this.pageConfig.is_active = 1;
		return this.scheduleMasterWrapperService.getScheduledStation(this.pageConfig).pipe(this.pickFirstOrUntil());
	}

	private getHolidays() {
		return this._generalAdminWrapperService.getHolidayList(this.holidayPageConfig).pipe(this.pickFirstOrUntil());
	}

	public loadAppointmentsAndHolidays() {
		this.isLoading = true;
		this.unsubscribeSubscriptionList();

		this.subscriptionList = forkJoin({
			appointments: this.getScheduledAppointmentList(),
			holidays: this.getHolidays()
		})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: ({ appointments, holidays }) => {
					const mappedSchedules =
						appointments?.map(row =>
							CalendarEventHelper.mapData(row, ["id"], ["start_time"], ["end_time"], ["is_active"], ["staff_name"])
						) ?? [];

					const mappedHolidays =
						holidays?.items?.map(row =>
							CalendarEventHelper.mapData(
								row,
								["holidayIdUlid"],
								["holidayStartDate"],
								["holidayEndDate"],
								undefined,
								undefined,
								undefined,
								undefined,
								() => true
							)
						) ?? [];

					this.eventData = [...mappedSchedules, ...mappedHolidays];
				},
				error: err => {
					console.error("Error:", err);
				}
			});
	}

	private getHolidayStatus() {
		this.autoCompleteService
			.getMasterType(MasterDataEnum.HOLIDAY_STATUS, {}, [HolidayStatusEnum.ACTIVE])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res =>
					setValuetoObject(this.holidayPageConfig, "q.filters.holidayStatuses", [...res.map(item => item.id)])
			});
	}

	public handleDateChange(dataChanges: { type: string | null; from: string; to?: string }) {
		if (!this.stationDetails?.idUlid) return;

		const startDate = parseDate(dataChanges.from, "YYYY-MM-DD", "DD-MM-YYYY");
		const endDate = dataChanges?.to ? parseDate(dataChanges.to, "YYYY-MM-DD", "DD-MM-YYYY") : startDate;

		this.pageConfig.date_range = {
			type: "range",
			date_from: startDate,
			date_to: endDate
		};

		this.setPageConfig();

		this.loadAppointmentsAndHolidays();
	}

	public eventAdded(data: CalendarEvent) {
		console.log(data);
	}

	public eventClicked(data: any) {
		this.ViewScheduleComponent.isStation = true;
		this.ViewScheduleComponent.scheduleViewModal = data.event.meta;
		this.ViewScheduleComponent.staffType = "station";
		this.ViewScheduleComponent.fetchScheduleData();
		this.ViewScheduleComponent.toggleDrawer();
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("station", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("appointment", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}`
				},
				{
					label: this.translocoService.selectTranslate("schedule_master", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/station`
				},
				{
					label: this.translocoService.selectTranslate("station", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/station`
				},
				{
					label: this.translocoService.selectTranslate("my_schedule", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/station/station-details/${this.stationId}`
				}
			]
		});
	}

	openOffDuty() {
		this.matDialog
			.open(OffDutyDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				data: {
					id: this.stationId, // set ID
					stationDetails: this.stationDetails,
					companyDetails: this.companyDetails,
					isStationSchedule: true,
					isSchedule: true // to set time-date details set true
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
					this.loadAppointmentsAndHolidays();
					//this.utilityService.showSnackBarCloseLabel(response.data);
				}
			});
	}

	public onDutyChange(type: string) {
		if (type == "toggle") this.ViewScheduleComponent.toggleDrawer();
		this.loadAppointmentsAndHolidays();
	}

	public getSummaryCount() {
		this.scheduleMasterWrapperService
			.getOverallStationAptCount(this.stationId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					for (const [key, value] of Object.entries(res.data)) {
						this.tabInfo.forEach(tab => {
							if (tab.id === key && value) {
								tab.count = value;
							}
						});
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	public openAptPatientList(event: ScheduleAppointmentViewModal[]) {
		this.matDialog
			.open(ScheduleSlotPatientListComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				data: {
					scheduleData: event,
					type: "station"
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {}
			});
	}

	public openCreateSchedule() {
		this.createScheduleComponent.isStation = true;
		this.createScheduleComponent.companyDetails = this.companyDetails;
		this.createScheduleComponent.stationDetails = this.stationDetails;
		this.createScheduleComponent.initComponent();
		setTimeout(() => {
			this.createScheduleComponent.configureFormValues();
			this.createScheduleComponent.toggleDrawer();
		}, 500);
	}

	public openScheduleList() {
		this.scheduleListComponent.stationUlId = this.stationId;
		this.scheduleListComponent.initComponent();
		this.scheduleListComponent.toggleDrawer();
	}

	public onEditSchedule(scheduleData: ScheduleAppointmentViewModal, isMasterData: boolean = false) {
		if (!isMasterData) {
			this.ViewScheduleComponent.toggleDrawer();
		} else {
			this.ViewScheduleMasterComponent.toggleDrawer();
		}
		this.isEdit = true;
		this.scheduleViewModal = scheduleData;
		this.createScheduleComponent.isEdit = true;
		this.createScheduleComponent.schedulePlanDetail = scheduleData;
		this.createScheduleComponent.isMasterDataForEdit = isMasterData;
		this.openCreateSchedule();
	}

	public onDeleteSchedule() {
		this.ViewScheduleComponent.toggleDrawer();
		this.loadAppointmentsAndHolidays();
	}

	public routeToViewFromSchList(event: { data: ScheduleMasterScheduleViewModel; staffType: string }) {
		this.scheduleListComponent.toggleDrawer();
		this.ViewScheduleMasterComponent.scheduleViewModal = event.data;
		this.ViewScheduleMasterComponent.staffType = event.staffType;
		this.ViewScheduleMasterComponent.toggleDrawer();
	}

	public onEditSchedulePlan(scheduleData: ScheduleAppointmentViewModal) {
		this.ViewScheduleComponent.toggleDrawer();
		this.isEdit = true;
		this.EditSchedulePlanComponent.isStation = true;
		this.EditSchedulePlanComponent.scheduleViewModal = scheduleData;
		this.EditSchedulePlanComponent.toggleDrawer();
	}

	public onUpdatedSchedulePlan() {
		this.loadAppointmentsAndHolidays();
	}
}
