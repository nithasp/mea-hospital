import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { DIALOG_WIDTH_XL, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { StaffPayload } from '@shared/models/payload/staff.payload';
import { CompanyViewModel } from '@shared/models/view/company.view';
import { ScheduleMasterStaffViewModel } from '@shared/models/view/schedule-master-staff.view';
import { StaffBasicInfoViewModel } from '@shared/models/view/staff.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { ScheduleMasterWrapperService } from '@shared/services/local-services/wrapper/schedule-master-wrapper.service';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { CalendarEventHelper } from '@ui/shared-resources/class/calendar-event.class';
import { CalendarEvent, CalendarView } from 'angular-calendar';
import { CreateScheduleComponent } from '../../shared/create-schedule/create-schedule.component';
import { ISchedulePlanFilters } from '@shared/models/interfaces/filters/IScheduleMasterStaffFilters';
import { ScheduleAppointmentViewModal } from '@shared/models/view/schedule-appointment.view';
import { OffDutyDialogComponent } from '../../shared/off-duty-dialog/off-duty-dialog.component';
import { getUTCDate, parseDate, setValuetoObject } from '@shared/functions';
import { ViewScheduleComponent } from '../../shared/view-schedule/view-schedule.component';
import { finalize, forkJoin } from 'rxjs';
import { ScheduleListComponent } from '../../shared/schedule-list/schedule-list.component';
import { ScheduleSlotPatientListComponent } from '../../shared/schedule-slot-patient-list/schedule-slot-patient-list.component';
import { EditSchedulePlanComponent } from '../../shared/edit-schedule-plan/edit-schedule-plan.component';
import { ScheduleMasterScheduleViewModel } from '@shared/models/view/schedule-master-schedule.view';
import { ViewScheduleMasterComponent } from '../../shared/view-schedule-master/view-schedule-master.component';
import { AutocompleteService } from '@shared/services/global-services/base/autocomplete.service';
import { GeneralAdminWrapperService } from '@shared/services/local-services/wrapper/general-admin-wrapper.service';
import { HolidayViewModel } from '@shared/models/view/holiday.view';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { HolidayStatusEnum } from '@shared/enums/holidayStatus.enum';
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from '@shared/constants/date-time';

@Component({
  selector: 'app-other-staff-schedule-details',
  templateUrl: './other-staff-schedule-details.component.html',
  styleUrls: ['./other-staff-schedule-details.component.scss']
})
export class OtherStaffScheduleDetailsComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild("createScheduleComponent") createScheduleComponent: CreateScheduleComponent;
  @ViewChild("ViewScheduleComponent") ViewScheduleComponent: ViewScheduleComponent;
  @ViewChild("scheduleListComponent") scheduleListComponent: ScheduleListComponent;
  @ViewChild("EditSchedulePlanComponent") EditSchedulePlanComponent: EditSchedulePlanComponent;
  @ViewChild("ViewScheduleMasterComponent") ViewScheduleMasterComponent: ViewScheduleMasterComponent;

  public isBannerLoading: boolean = true;
  public isLoading: boolean = false;
  eventData: CalendarEvent<ScheduleMasterStaffViewModel | HolidayViewModel>[] = [];

  public tabInfo = [
    { id: "total", title: this.translocoService.selectTranslate('total_appointment', {}, 'scheduleMaster'), count: 0, icon: "date-range", iconClass: "!bg-primary-500" },
		{ id: "confirmed", title: this.translocoService.selectTranslate('confirmed_appointment', {}, 'scheduleMaster'), count: 0, icon: "check", iconClass: "!bg-cyan-500" },
		{ id: "cancelled", title: this.translocoService.selectTranslate('canceled_appointment', {}, 'scheduleMaster'), count: 0, icon: "cancel", iconClass: "!bg-warn-500" }
	];
  public staffUlId: string;
  public companyDetails: CompanyViewModel;
  public staffDetails: StaffBasicInfoViewModel = {} as StaffBasicInfoViewModel;
  public staffNoteControl: FormControl<string> = new FormControl();
  public showNoteTextArea = false;
  public calenderInitialView: CalendarView = CalendarView.Week
  public pageConfig: ISchedulePlanFilters = {}
  public isEdit: boolean = false;
  public scheduleViewModal: ScheduleAppointmentViewModal;
	private holidayPageConfig: ICommonFilters = {
		q: {
			filters: { },
			searches: {},
			pageSize: 150
		},
		page: 1
	};
	public service_date: string | null;
	public service_date_object: Date | undefined;


  constructor(
    private activatedRoute: ActivatedRoute,
    private utilityService: UtilityService,
    private translocoService: TranslocoService,
    private breadcrumpV2: BreadcrumbV2Helper,
    private scheduleMasterWrapperService: ScheduleMasterWrapperService,
    private matDialog: MatDialog,
    private staffWrapperService: StaffWrapperService,
		private autoCompleteService: AutocompleteService,
		private _generalAdminWrapperService: GeneralAdminWrapperService,
  ) {
    super();
		this.service_date = activatedRoute.snapshot.queryParams["service_date"];
		if(this.service_date) {
			this.calenderInitialView = CalendarView.Day;
		}
  }


  ngOnInit(): void {
    this.setPageConfig();
		this.getHolidayStatus();
    this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
      this.staffUlId = params['staffUlId'];
      this.pageConfig.doctor_uuid = [this.staffUlId];
      this.getSummaryCount();
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setBreadcrumbV2();
    }, TABLE_LOAD_DELAY);
  }

  public staffBannerResponse(resp: { compantDetails: CompanyViewModel, staffDetails: StaffBasicInfoViewModel }) {
    this.isBannerLoading = false;
    this.companyDetails = resp.compantDetails;
    this.staffDetails = resp.staffDetails;
    this.staffNoteControl.setValue(this.staffDetails.note ?? '');

		setValuetoObject(this.holidayPageConfig, "q.filters.organizationIdUlid", this.staffDetails.organizationIdUlid);
		setValuetoObject(this.holidayPageConfig, "q.filters.institutes", [...this.staffDetails.staffPostions.map(row => row.institutionId)]);

		this.loadAppointmentsAndHolidays();
  }

  public getSummaryCount() {
    this.scheduleMasterWrapperService.getOverallAptCount(this.staffUlId)
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: res => {
          for(const [key, value] of Object.entries(res.data)) {
            this.tabInfo.forEach(tab => {
              if(tab.id === key && value) {
                tab.count = value;
              }
            });
          }
        },
        error: err => this.utilityService.displayErrorSnackbar(err)
      })
  }

  public updateStaffNotes() {
    if (this.staffNoteControl.value?.trim()) {
      const payload: StaffPayload = {
        staffIdUlid: this.staffDetails.idUlid,
        note: this.staffNoteControl.value
      } as any;

      this.staffWrapperService
        .updateStaffNote(this.companyDetails.idUlid, payload)
        .pipe(
          this.pickFirstOrUntil(),
        )
        .subscribe({
          next: response => {
            this.showNoteTextArea = false;
            this.staffDetails.note = payload.note ?? '';
            const message = this.translocoService.translate("staff_note_updated_successfully", {}, "scheduleMaster");
            this.utilityService.showSnackBarCloseLabel(message);
          },
          error: err => this.utilityService.displayErrorSnackbar(err)
        });
    }
  }

  public openCreateSchedule() {
    this.createScheduleComponent.companyDetails = this.companyDetails;
    this.createScheduleComponent.staffDetails = this.staffDetails;
    this.createScheduleComponent.initComponent();
    setTimeout(() => {
      this.createScheduleComponent.configureFormValues();
      this.createScheduleComponent.toggleDrawer();
    }, 500);

  }

  public openScheduleList() {
    this.scheduleListComponent.staffUlId = this.staffUlId;
    this.scheduleListComponent.initComponent();
    this.scheduleListComponent.toggleDrawer();
  }

  private setBreadcrumbV2(): void {
    this.breadcrumpV2.setBreadcrumbV2({
      headerTitle: this.translocoService.selectTranslate("my_schedule", {}, "breadcrumb"),
      items: [
        {
          label: this.translocoService.selectTranslate("appointment", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}`
        },
        {
          label: this.translocoService.selectTranslate("schedule_master", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}`
        },
        {
          label: this.translocoService.selectTranslate("other_medical_staff", {}, "scheduleMaster"),
          url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/other-medical-staff-list`
        },
        {
          label: this.translocoService.selectTranslate("my_schedule", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff/other-staff-schedule/${this.staffUlId}`
        }
      ]
    });
  }

  handleDateChange(dataChanges: {type: string | null, from: string , to?: string}) {
    const startDate = parseDate(dataChanges.from, "YYYY-MM-DD", "DD-MM-YYYY");
		const endDate = dataChanges?.to ? parseDate(dataChanges.to, "YYYY-MM-DD", "DD-MM-YYYY") : startDate;

		this.pageConfig.date_range = {
			type: "range",
			date_from: startDate,
			date_to: endDate
		};

		setValuetoObject(this.holidayPageConfig, "q.filters.startDate", getUTCDate(dataChanges.from));
    setValuetoObject(this.holidayPageConfig, "q.filters.endDate", getUTCDate(dataChanges?.to ?? dataChanges.from));

		if(this.service_date) {
			this.service_date_object = new Date(parseDate(this.service_date, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT));
			this.pageConfig.date_range.date_from = this.service_date;
			this.pageConfig.date_range.date_to = this.service_date;
		}

		this.loadAppointmentsAndHolidays();
  }

  private setPageConfig(){
    this.pageConfig.is_active = 1;
    this.pageConfig.doctor_uuid = [this.staffUlId];
  }


	private getScheduledAppointmentList() {
    this.pageConfig.is_active = 1;
    this.pageConfig.doctor_uuid = [this.staffUlId];
    return this.scheduleMasterWrapperService
			.getScheduledAppointmentList(this.pageConfig)
			.pipe(this.pickFirstOrUntil());
	}

	private getHolidays() {
    return this._generalAdminWrapperService
			.getHolidayList(this.holidayPageConfig)
			.pipe(this.pickFirstOrUntil());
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
					const mappedSchedules = appointments?.map(row =>
						CalendarEventHelper.mapData(row, ["id"], ["start_time"], ["end_time"], ["is_active"], ["staff_name"])
					) ?? [];

					const mappedHolidays = holidays?.items?.map(row =>
						CalendarEventHelper.mapData(row, ["holidayIdUlid"], ["holidayStartDate"], ["holidayEndDate"], undefined, undefined, undefined, undefined, () => true)
					) ?? [];

					this.eventData = [...mappedSchedules, ...mappedHolidays];
				},
				error: err => {
					console.error('Error:', err);
				}
			});
	}

	private getHolidayStatus() {
		this.autoCompleteService
			.getMasterType(MasterDataEnum.HOLIDAY_STATUS, {}, [HolidayStatusEnum.ACTIVE])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => setValuetoObject(this.holidayPageConfig, "q.filters.holidayStatuses", [...res.map(item => item.id)])
			})
	}

  public eventClicked(data:any){
    this.ViewScheduleComponent.scheduleViewModal = data.event.meta;
    this.ViewScheduleComponent.staffType = 'other-staff';
    this.ViewScheduleComponent.fetchScheduleData();
    this.ViewScheduleComponent.toggleDrawer();
  }

  public onEditSchedule(scheduleData: ScheduleAppointmentViewModal, isMasterData: boolean = false) {
    if(!isMasterData) {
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

  public onDeleteSchedule(){
    this.ViewScheduleComponent.toggleDrawer();
    this.loadAppointmentsAndHolidays();
  }

  public routeToViewFromSchList(event: {data: ScheduleMasterScheduleViewModel, staffType: string}) {
		this.scheduleListComponent.toggleDrawer();
		this.ViewScheduleMasterComponent.scheduleViewModal = event.data;
    this.ViewScheduleMasterComponent.staffType = event.staffType;
		this.ViewScheduleMasterComponent.toggleDrawer();
	}

  public onDutyChange(type:string){
    if(type == "toggle") this.ViewScheduleComponent.toggleDrawer();
    this.loadAppointmentsAndHolidays();
  }

  public openAptPatientList(event: ScheduleAppointmentViewModal[]) {
		this.matDialog
			.open(ScheduleSlotPatientListComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				data: {
          scheduleData: event,
          type: "other_staff"
        }
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {}
			});
	}

  openOffDuty(staffData:any){
    this.matDialog
    .open(OffDutyDialogComponent, {
      autoFocus: false,
      width: DIALOG_WIDTH_XL,
      data: {
        staffDetails: staffData, // send staff-details
        isSchedule: true // to set time-date details set true
      }
    })
    .afterClosed()
    .pipe(this.pickFirstOrUntil())
    .subscribe({
      next: (response: any) => {
        this.loadAppointmentsAndHolidays();
      }
    });
  }

  public onEditSchedulePlan(scheduleData: ScheduleAppointmentViewModal){
    this.ViewScheduleComponent.toggleDrawer();
    this.isEdit = true;
    this.EditSchedulePlanComponent.scheduleViewModal = scheduleData;
    this.EditSchedulePlanComponent.toggleDrawer();
  }

  public onUpdatedSchedulePlan(){
    this.loadAppointmentsAndHolidays();
  }
}
