import { CalendarEvent, CalendarView } from "angular-calendar";
import { EMPTY, filter, finalize, forkJoin, of, Subject } from "rxjs";
import moment, { locale } from "moment-timezone";

import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, OnInit, Output, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DATE_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DIALOG_WIDTH_LG, MODAL_WIDTH_SM, PAGE_LOAD_DELAY } from "@shared/constants/utility";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { DutyTypeEnum } from "@shared/enums/schedule-master.enum";
import {
  formatDate,
  formatDateTime,
  formatLocalDate,
  formatLocalDateTime,
  generateTimes,
  getCurrentDateTime,
  getCurrentLocalDateTime,
  getDateObject,
  isSameDay,
  parseDate,
  removeDuplicate
} from "@shared/functions";
import { AppointmentManagementForm } from "@shared/models/forms/appointment-management.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ISchedulePlanFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { IHospital } from "@shared/models/interfaces/http/IHospital";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ScheduleDoctorCalenderComponent } from "@ui/schedule-doctor-calender/schedule-doctor-calender/schedule-doctor-calender.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import {
  AddUpdateViewAppointmentDetailDialogComponent,
  IAddUpdateViewAppointmentDetailDialogInput,
  MODE
} from "../shared/add-update-view-appointment-detail-dialog/add-update-view-appointment-detail-dialog.component";
import { AppointmentPatientListPopupComponent } from "../shared/appointment-patient-list-popup/appointment-patient-list-popup.component";
import { IRoomV2 } from "@shared/models/interfaces/IRoomV2";

export interface Event2 {
  id: number;
  allowed_patients?: number;
  allow_over_book?: boolean;
  start_time: string;
  end_time: string;
  service_date: string;
  title?: any;
  note?: string;
  slot_duration: { name: string };
  booked_patient: { mas_schedule_id: number; start_time: string; end_time: string; count: number }[];
  schedule_master_obj: {
    doctor_name: string;
    doctor_uuid: string;
    department_name: string;
    department_uuid: string;
    station_name: string;
    station_uuid: string;
    hospital_name: string;
    hospital_uuid: string;
  };
  duty_type: {
    id: number;
    name: string;
  };
  headerDept?: any;
  headerStation?: string;
	room_detail: IRoomV2 | null;
}

interface stationChip {
  schedule_name: string;
  total: number;
  department_name: string;
  time_slots: { start_time: string; end_time: string }[];
}

interface DialogPatientData {
  service_date: string;
  view: CalendarView;
  doctor_uuid: string;
  hospital_uuid: string;
  department_uuid: string;
  station_uuid: string;
  masScheduleIds: any;
  start_time?: string;
  end_time?: string;
}

@Component({
  selector: "app-create-appointment",
  templateUrl: "./create-appointment.component.html",
  styleUrls: ["./create-appointment.component.scss"],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" }]
})
export class CreateAppointmentComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild("hospital") hospital: SelectComponent;
  @ViewChild("department") department: SelectComponent;
  @ViewChild("nurseStation") nurseStation: SelectComponent;
  @ViewChild("doctor") doctor: SelectComponent;

  @ViewChild("calendarDoctor") calendarDoctor: ScheduleDoctorCalenderComponent;
  @Output() newEventCreated = new EventEmitter<CalendarEvent>();

  @Output() dayClicked = new EventEmitter<Date>();

  public isDeptReset: boolean = false;
  public isDoctorReset: boolean = false;
  public isStationReset: boolean = false;

  constructor(
    public fb: FormBuilder,
    private translocoService: TranslocoService,
    private breadcrumpV2: BreadcrumbV2Helper,
    private matDialog: MatDialog,
    private appointmentManagementWrapperService: AppointmentManagementWrapperService,
    private utilityService: UtilityService,
    private opdWrapperService: OpdWrapperService,
    private masterDataService: MasterDataService,
    private hospitalWrapperService: HospitalWrapperService,
    private companyWrapperService: CompanyWrapperService,
    private cdrf: ChangeDetectorRef,
    private _router: Router,
    private _activatedRoute: ActivatedRoute
  ) {
    super();
  }

  //appointmentForm
  public appointmentForm: FormGroup<AppointmentManagementForm>;
  public facilityResourceType: number;
  public stationType: number;
  public organizationId: string;
  public isEnumDataLoading: boolean = false;
  public isLoading: boolean = false;
  public currentDate = getCurrentLocalDateTime();
  public isNewEventLoad: boolean;
  public pageConfig: ISchedulePlanFilters = {};
  public refresh = new Subject<void>();

  coutDoctor: number;
  maxDoctors: number = 5;
  doctors: any[];
  events: CalendarEvent[] = [];
  $events: Event;

  selectedDoctors: Array<{ id: string; name: string }>;
  stationChips: stationChip[];

  totalPatients = 0;
  uniqueDepartments = new Set<string>();
  uniqueStations = new Set<string>();
  slotOptions: AutoCompleteOption<string>[] = [];
  fromValuesData: any;

  ngOnInit(): void {
    this.initializeForm();
    this.getFacilityStationTypeEnum();
    this.getCompanyDetails();
    this.isNewEventLoad = true;
  }

  initializeForm() {
    this.appointmentForm = this.fb.group<AppointmentManagementForm>(new AppointmentManagementForm());
    this.appointmentForm.controls.appointment_date.setValue(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
    this.slotOptions = this.generateTimeSlots();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setBreadcrumbV2();
      this.setPageConfig();
      this.loadAPIFromServers();
      this.calendarDoctor.viewDate = new Date();
    }, PAGE_LOAD_DELAY);
    this.appointmentForm.markAsUntouched();
  }

  private loadAPIFromServers() {
    this.isDeptReset = !this.isDeptReset;
    this.isStationReset = !this.isStationReset;
    this.isDoctorReset = !this.isDoctorReset;
  }

  private getCompanyDetails() {
    this.companyWrapperService
      .getFirstCompanyDetails()
      .pipe(this.pickUntil())
      .subscribe({
        next: data => {
          if (!data?.idUlid) {
            return;
          }
          this.organizationId = data?.idUlid;
          this.appointmentForm.controls.organization_uuid.setValue(this.organizationId);
        }
      });
  }

  private getFacilityStationTypeEnum() {
    this.isEnumDataLoading = true;
    forkJoin([
      this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
      this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
    ])
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: ([facilityResp, nurseResp]) => {
          this.facilityResourceType = facilityResp.items.find(
            value => value.label === FacilityResourceTypesEnum.NURSE_STATION
          )?.idInt as number;
          this.stationType = nurseResp.items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
        },
        complete: () => (this.isEnumDataLoading = false)
      });
  }

  public hospitalListApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.selectedIdOnTop = [];
    pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
    pageConfig.q.filters = {
      status: true
    }
    return this.hospitalWrapperService.getBothHospitalsAndClinicForAutoCompleteDropdown(pageConfig);
  };

  onHospitalInitialValueSet(data?: AutoCompleteOption<IHospital>): void {
    this.isDeptReset = !this.isDeptReset;
    this.isStationReset = !this.isStationReset;
    this.isDoctorReset = !this.isDoctorReset;
  }

  public departmentListApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.selectedIdOnTop = [];
    if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
      pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
    }
    pageConfig.q.filters = { parentMsoIdUlid: this.appointmentForm.controls.hospital_uuid.value, department: search };
    pageConfig.q.searches = { ...pageConfig.q.searches, department: search };

    pageConfig.q.searches = {
      title: search
    };

    if (!this.appointmentForm.controls.hospital_uuid.value) return of([]);
    return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
  };

  public nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.selectedIdOnTop = [];
    if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
      pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
    }
    pageConfig.q.filters = {
      facilityResourceType: this.facilityResourceType,
      // stationType: this.stationType,
      status: true
    };

    pageConfig.q.searches = {
      title: search
    };

    if (this.appointmentForm.controls.department_uuid.value)
      pageConfig.q.filters.departmentIdUlids = [this.appointmentForm.controls.department_uuid.value];
    if (this.appointmentForm.controls.hospital_uuid.value) {
			pageConfig.q.orSearches = {
				hospital: this.appointmentForm.controls.hospital_uuid.value,
				clinic: this.appointmentForm.controls.hospital_uuid.value
			};
		}

    if (!this.appointmentForm.controls.hospital_uuid.value && !this.appointmentForm.controls.department_uuid.value)
      return EMPTY;
    return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
  };

  public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.selectedIdOnTop = [];
    if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
      pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
    }
    pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };

    pageConfig.q.filters = { status: true };

    if (this.appointmentForm.controls.department_uuid.value)
      pageConfig.q.filters.department = this.appointmentForm.controls.department_uuid.value;
    if (this.appointmentForm.controls.hospital_uuid.value) {
			pageConfig.q.orSearches = {
				hospital: this.appointmentForm.controls.hospital_uuid.value,
				clinic: this.appointmentForm.controls.hospital_uuid.value
			};
		}

    if (!this.appointmentForm.controls.hospital_uuid.value && !this.appointmentForm.controls.department_uuid.value)
      return EMPTY;
    return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe();
  };

  public hospitalSelectionChanges(data: any) {
    this.appointmentForm.controls.hospital_name.setValue(data.value);
    this.appointmentForm.controls.department_uuid.reset();
    this.appointmentForm.controls.department_name.reset();
    this.appointmentForm.controls.station_uuid.reset();
    this.appointmentForm.controls.station_name.reset();
    this.appointmentForm.controls.doctor_uuid.reset();
    this.appointmentForm.controls.doctor_name.reset();
    this.isDeptReset = !this.isDeptReset;
    this.isStationReset = !this.isStationReset;
    this.isDoctorReset = !this.isDoctorReset;
    this.doctors = [];
  }

  public departmentSelectionChanges(data: any) {
    this.appointmentForm.controls.department_name.setValue(data.value);
    this.appointmentForm.controls.station_uuid.reset();
    this.appointmentForm.controls.station_name.reset();
    this.appointmentForm.controls.doctor_uuid.reset();
    this.appointmentForm.controls.doctor_name.reset();
    this.isStationReset = !this.isStationReset;
    this.isDoctorReset = !this.isDoctorReset;
    this.doctors = [];
  }

  public nurseStationSelectionChanges(data: any) {
    this.appointmentForm.controls.station_contact_number.setValue(
      `${data?.data?.countryCode ?? ""} ${data?.data?.phoneNum ?? ""}` as string
    );
    this.appointmentForm.controls.station_name.setValue(data.value);
  }

  public doctorSelectionChanges(data: any) {
    this.doctors = data;
    this.coutDoctor = data.length;
    if (this.coutDoctor > this.maxDoctors) {
      data.pop();
    }
    this.selectedDoctors = data.map((row: AutoCompleteOption<any>) => ({ id: row.id, name: row.value }));
    this.appointmentForm.controls.doctor_name.setValue(data.value);
  }

  doctorCheckboxSelectionChanged(doc: any, $event: Event) {
    const fromValues = this.appointmentForm.getRawValue();
    const currentDoctorUUIDs: string[] = fromValues.doctor_uuid || [];

    const docId = doc.id;

    const index = currentDoctorUUIDs.indexOf(docId);
    if (index > -1) {
      currentDoctorUUIDs.splice(index, 1);
    } else {
      currentDoctorUUIDs.push(docId);
    }
    this.appointmentForm.controls.doctor_uuid.setValue(currentDoctorUUIDs);
    this.selectedDoctors = this.doctors
      .filter(item => currentDoctorUUIDs.includes(item.id))
      .map((row: any) => ({ id: row.id, name: row.value }));
  }

  getInitials(data: string) {
    const strArr = data.split("");
    const arrLen = strArr.length;
    return arrLen > 1 ? strArr[0][0] + strArr[arrLen - 1][0] : strArr[0][0];
  }

  public setNurseStationInitialValue(data: any) {
    this.appointmentForm.controls.station_name.setValue(data.value);
  }

  public setDoctorInitialValue(data: any) {
    this.appointmentForm.controls.doctor_name.setValue(data.value);
  }

  onDateChange(newDate: any): void {
    this.slotOptions = this.generateTimeSlots();
  }

  handleDateChange(dataChanges: any) {
    this.pageConfig.date_range = {
      type: "range",
      date_from: parseDate(dataChanges.from, "YYYY-MM-DD", "DD-MM-YYYY"),
      date_to: dataChanges?.to
        ? parseDate(dataChanges.to, "YYYY-MM-DD", "DD-MM-YYYY")
        : parseDate(dataChanges.from, "YYYY-MM-DD", "DD-MM-YYYY")
    };
    this.getScheduledAppointmentList();
    this.getScheduledAppointmentListByStation();
  }

  clearFilters() {
    this.appointmentForm.reset();
    this.appointmentForm.controls.department_uuid.reset();
    this.appointmentForm.controls.department_name.reset();
    this.appointmentForm.controls.station_uuid.reset();
    this.appointmentForm.controls.station_name.reset();
    this.appointmentForm.controls.doctor_uuid.reset();
    this.appointmentForm.controls.doctor_name.reset();
    this.appointmentForm.reset();
    this.isDeptReset = !this.isDeptReset;
    this.isStationReset = !this.isStationReset;
    this.isDoctorReset = !this.isDoctorReset;
    this.doctors = [];
    this.events = [];
    this.refresh.next();
    this.isNewEventLoad = true;
  }

  applyCalender({ view, date }: { view?: CalendarView; date?: Date }) {
    this.appointmentForm.markAllAsTouched();
    if (this.appointmentForm.invalid) {
      this.utilityService.scrollToError();
      return;
    }

    const fromValues = this.appointmentForm.getRawValue();
    this.fromValuesData = fromValues;
    const selectedDate = date || fromValues.appointment_date;

    this.calendarDoctor.viewDate = new Date(selectedDate!);

    this.pageConfig.hospital_uuid = fromValues.hospital_uuid || "";
    this.pageConfig.doctor_uuid = [...(fromValues.doctor_uuid || "")];
    this.pageConfig.department_uuid = fromValues.department_uuid || "";
    this.pageConfig.station_uuid = fromValues.station_uuid || "";
    this.pageConfig.date_range = {
      type: "exact",
      date: formatLocalDate(selectedDate || "", "DD-MM-YYYY")
    };

    if (view === CalendarView.Week) {
      this.pageConfig.date_range = {
        type: "range",
        date_from: formatLocalDate(moment(selectedDate).startOf("weeks").toDate(), "DD-MM-YYYY"),
        date_to: formatLocalDate(moment(selectedDate).endOf("weeks").toDate(), "DD-MM-YYYY")
      };
    }

    if (view === CalendarView.Month) {
      this.pageConfig.date_range = {
        type: "range",
        date_from: formatLocalDate(moment(selectedDate).startOf("month").toDate(), "DD-MM-YYYY"),
        date_to: formatLocalDate(moment(selectedDate).endOf("month").toDate(), "DD-MM-YYYY")
      };
    }

    this.isNewEventLoad = false;
    // this.getScheduledAppointmentList();
    // this.getScheduledAppointmentListByStation();
    if (fromValues.station_uuid && !fromValues.doctor_uuid) {
      this.getScheduledAppointmentListByStation();
    } else {
      this.getScheduledAppointmentList();
    }

    this.refresh.next();
  }

  generateTimeSlots(): AutoCompleteOption<any>[] {
    const selectedDate = formatDate(
      this.appointmentForm.controls.appointment_date.value as string,
      DATE_PAYLOAD_FORMAT
    );
    const curDate = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);
    const isCurrentDay = isSameDay(selectedDate, curDate);

    if (isCurrentDay) {
      return generateTimes(getCurrentLocalDateTime("HH:00"));
    } else {
      return generateTimes();
    }
  }

  private setPageConfig() {
    this.pageConfig.is_active = 1;
    this.pageConfig.date_range = {
      type: "exact",
      date: getCurrentDateTime("DD-MM-YYYY").toString()
    };
  }

  public getScheduledAppointmentList() {
    this.isLoading = true;
    this.unsubscribeSubscriptionList();
    this.subscriptionList = this.appointmentManagementWrapperService
      .getScheduledAppointmentListV2(this.pageConfig)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: res => {
          this.calendarDoctor.events = res.flatMap((event: Event2) => this.parseEvent(event));
          this.calendarDoctor.refresh.next();
          this.stationChips = this.mapEventsToPlanChips(this.calendarDoctor.events);
        }
      });
  }

  public getScheduledAppointmentListByStation() {
    this.isLoading = true;
    this.unsubscribeSubscriptionList();
    this.subscriptionList = this.appointmentManagementWrapperService
      .getScheduledAppointmentListByStationV2(this.pageConfig)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: res => {
          this.calendarDoctor.events = res.flatMap((event: Event2) => this.parseEvent(event));
          this.calendarDoctor.refresh.next();

          this.stationChips = this.mapEventsToPlanChips(this.calendarDoctor.events);
        }
      });
  }

  getUniqueValues(events: any[], key: string): any[] {
    const unique = new Set(events.map(event => event.meta[key]));
    return Array.from(unique);
  }

  getTotalPatientCount(events: any[]): number {
    return events.reduce((acc, event) => acc + event.meta.patientCount, 0);
  }

  parseEvent(event: Event2): CalendarEvent[] {
    if (!event.slot_duration) {
      return [];
    }

    const slotDuration = this.parseSlotDuration(event.slot_duration?.name);

    const serviceDate = formatLocalDate(event.service_date, "YYYY-MM-DD");
    const startTime = moment(`${serviceDate} ${event.start_time}`, "YYYY-MM-DD HH:mm:ss");
    const endTime = moment(`${serviceDate} ${event.end_time}`, "YYYY-MM-DD HH:mm:ss");

    const slots: CalendarEvent[] = [];

    if (!startTime.isValid() || !endTime.isValid()) {
      return slots;
    }

    for (let time = startTime.clone(); time.isBefore(endTime); time.add(slotDuration, "minutes")) {
      const endSlotTime = moment(time).add(slotDuration, "minutes");
      let masScheduleIds: number[] = [];

      const patientCount = event.booked_patient.reduce((count, patient) => {
        const patientStartTime = moment(`${serviceDate} ${patient.start_time}`, "YYYY-MM-DD HH:mm:ss");
        const patientEndTime = moment(`${serviceDate} ${patient.end_time}`, "YYYY-MM-DD HH:mm:ss");
        if (time.isBefore(patientEndTime) && endSlotTime.isAfter(patientStartTime)) {
          count += patient.count;
          masScheduleIds.push(patient.mas_schedule_id);
        }
        return count;
      }, 0);

			const isPast = Number(getCurrentLocalDateTime("YYYYMMDDHHmm")) > Number(moment(endSlotTime).format("YYYYMMDDHHmm"));

      slots.push({
        start: time.toDate(),
        end: endSlotTime.toDate(),
        title: `${patientCount}`,
        meta: {
          scheduleId: event.id,
          note: event.note,
          patientCount: patientCount,
          allowPatientPerSlot: event.allowed_patients,
          allowOverBook: event.allow_over_book,
          doctor: event.schedule_master_obj.doctor_name,
          doctorUuid: event.schedule_master_obj.doctor_uuid,
          station: event.schedule_master_obj.station_name,
          stationUuid: event.schedule_master_obj.station_uuid,
          hospitalName: event.schedule_master_obj.hospital_name,
          hospitalUuid: event.schedule_master_obj.hospital_uuid,
          departmentName: event.schedule_master_obj.department_name,
          departmentUuid: event.schedule_master_obj.department_uuid,
          startTime: time.format("HH:mm"),
          endTime: endSlotTime.format("HH:mm"),
          isOffDuty: event.duty_type?.name === DutyTypeEnum.OFF_DUTY ? true : false,
          servicesDate: event.service_date,
          isPast,
          masScheduleId: masScheduleIds,
          headerDept: this.doctors ? this.doctors[0]?.data?.staffPostions : null,
          headerStation: event.schedule_master_obj.station_name,
          deptReq: this.fromValuesData.department_name,
          stationReq: this.fromValuesData.station_name,
          doctorReq: this.fromValuesData.doctor_name,
					roomDetails: event.room_detail
        },
        allDay: false
      });
    }
    slots.forEach(slot => {
      slot.meta['chipList'] = this.mapEventsToPlanChips(slots)[0];
    })
    return slots;
  }

  parseSlotDuration(slotDuration: string): number {
    const durationParts = slotDuration?.split(" ");
    const duration = parseInt(durationParts[0], 10);
    return duration;
  }

  splitSlots(data: any[]) {
    const slots: any[] = [];

    data.forEach((item: { slot_duration: { name: any }; start_time: string | Date; end_time: string | Date }) => {
      const slotDurationName = item.slot_duration.name;
      const slotDurationMinutes = parseInt(slotDurationName.split(" ")[0]);

      const startTime = getDateObject(item.start_time);
      const endTime = getDateObject(item.end_time);
      let currentSlotStart = startTime;

      while (currentSlotStart <= endTime) {
        const currentSlotEnd = moment(getDateObject(currentSlotStart)).add(slotDurationMinutes, "minutes").toDate();
        if (currentSlotEnd > endTime) break;

        const newSlot = {
          ...item,
          start_time: getDateObject(currentSlotStart),
          end_time: getDateObject(currentSlotEnd)
        };
        slots.push(newSlot);

        currentSlotStart = currentSlotEnd;
      }
    });

    return slots;
  }

  private setBreadcrumbV2(): void {
    this.breadcrumpV2.setBreadcrumbV2({
      headerTitle: this.translocoService.selectTranslate("Appointment Management", {}, "breadcrumb"),
      items: [
        {
          label: this.translocoService.selectTranslate("appointment", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}`
        },
        {
          label: this.translocoService.selectTranslate("Appointment Management", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}`
        }
      ]
    });
  }

  openPatientList(data?: any, fromMonthView: boolean = false) {
    let Data: any = {
      service_date: data.start || (data.event ? data.event?.meta?.servicesDate : undefined),
      view: CalendarView.Day,
      doctor_uuid: data.doctorUuid || (data.event ? data.event.meta.doctorUuid : undefined),
      hospital_uuid: data.hospitalUuid || (data.event ? data.event.meta.hospitalUuid : undefined),
      department_uuid: data.departmentUuid || (data.event ? data.event.meta.departmentUuid : undefined),
      station_uuid: data.stationUuid || (data.event ? data.event.meta.stationUuid : undefined)
    };

    if (fromMonthView) {
      Data["service_date"] = data.date;

      if (this.appointmentForm.controls.doctor_uuid.value) {
        Data["masScheduleIds"] = removeDuplicate(data?.events?.map((item: any) => item.meta.scheduleId) ?? []);
      } else {
        Data["schedulerStationId"] = removeDuplicate(data?.events?.map((item: any) => item.meta.scheduleId) ?? []);
      }
    } else {
      Data["start_time"] = data.startTime || (data.event ? data.event.meta.startTime : "");
      Data["end_time"] = data.endTime || (data.event ? data.event.meta.endTime : "");

      if (this.appointmentForm.controls.doctor_uuid.value) {
        Data["masScheduleIds"] = data.masScheduleIds || (data.event ? [data.event.meta.scheduleId] : undefined);
      } else {
        Data["schedulerStationId"] = data.masScheduleIds || (data.event ? [data.event.meta.scheduleId] : undefined);
      }
    }

    this.matDialog.open(AppointmentPatientListPopupComponent, {
      autoFocus: false,
      width: MODAL_WIDTH_SM,
      data: Data
    });
  }

  addedPatientAppointment(dataEvent: any) {
    const inputDialog: IAddUpdateViewAppointmentDetailDialogInput = {
      mode: MODE.CREATE,
      organizationUlid: this.appointmentForm.controls.organization_uuid.value as string,
      hospitalName: dataEvent.event.meta.hospitalName as string,
      hospitalUuid: dataEvent.event.meta.hospitalUuid as string,
      departmanetUuid: dataEvent.event.meta.departmentUuid as string,
      departmanetName: dataEvent.event.meta.departmentName as string,
      stationUuid: dataEvent.event.meta.stationUuid as string,
      stationName: dataEvent.event.meta.station as string,
      appointmentDate: formatLocalDate(dataEvent.event.meta.servicesDate),
      appointmentTimeStart: formatDateTime(dataEvent.event.start, TIME_PAYLOAD_FORMAT),
      appointmentTimeEnd: formatDateTime(dataEvent.event.end, TIME_PAYLOAD_FORMAT),
      doctorUuid: dataEvent.event.meta.doctorUuid as string,
      doctorName: dataEvent.event.meta.doctor as string,
      scheduleId: dataEvent.event.meta.scheduleId as number,
      stationContactNumber: this.appointmentForm.value.station_contact_number,
			roomDetails: dataEvent.event.meta.roomDetails
    };

    this.matDialog
      .open(AddUpdateViewAppointmentDetailDialogComponent, {
        autoFocus: false,
        width: DIALOG_WIDTH_LG,
        data: inputDialog
      })
      .afterClosed()
      .pipe(filter(Boolean))
      .subscribe(() => {
        this._router.navigate([`../schedule-list`], {
          relativeTo: this._activatedRoute
        });
      });
  }

  openDays(event: any) {
    this.calendarDoctor.viewTabChange({ id: CalendarView.Day } as any);
    this.refresh.next();
  }

  getIsDisabled(event: CalendarEvent): boolean {
    const allowPatientPerSlot = event.meta.allowPatientPerSlot;
    const patientCount = event.meta.patientCount;
    const allowOverBook = event.meta.allowOverBook;
    if (!allowOverBook && allowPatientPerSlot && patientCount >= allowPatientPerSlot) {
      return true;
    }
    return event.meta.isOffDuty || event.meta.isPast;
  }

  getPatientCount(event: CalendarEvent): string {
    const allowPatientPerSlot = event.meta.allowPatientPerSlot;
    const patientCount = event.meta.patientCount;
    const allowOverBook = event.meta.allowOverBook;
    if (allowPatientPerSlot > 0) {
      return `${patientCount}/${allowPatientPerSlot}`;
    }
    return patientCount;
  }

  getEventColor(event: CalendarEvent): string {
    const { allowPatientPerSlot, patientCount, allowOverBook, isOffDuty, isPast } = event.meta;
    let colorClass = "";

    if (isPast) {
      colorClass = "disable-slot";
    }

    if (isOffDuty) {
      return "disable-slot text-accent-400";
    }
    if (allowOverBook && patientCount > allowPatientPerSlot) {
      return colorClass + " yellow";
    }
    if (!allowOverBook && allowPatientPerSlot > 0 && patientCount === allowPatientPerSlot) {
      return colorClass + " red";
    }
    return colorClass + " text-primary-default";
  }

  mapEventsToPlanChips(events: any[]): any[] {
    const groupEvents = this.groupAndSortEvents(events);

    return Object.keys(groupEvents).map(station => {
      // @ts-ignore
      const stationEvents = groupEvents[station];
      // @ts-ignore
      const time_slots = stationEvents.map(event => {
        return {
          start_time: event.start,
          end_time: event?.end,

        };
      });
      return {
        schedule_name: station,
        total: time_slots.length,
        department_name: stationEvents[0].meta.department_name,
        time_slots: time_slots,
      };
    });
  }

  groupAndSortEvents(events: any[]): any[] {
    // Group events by station
    const groupedEvents = events.reduce((acc, event) => {
      const station = event.meta.station;
      if (!acc[station]) {
        acc[station] = [];
      }
      acc[station].push(event);
      return acc;
    }, {});

    // Sort time slots within each station
    for (const station in groupedEvents) {
      groupedEvents[station].sort((a: any, b: any) => {
        const startA = new Date(a.start);
        const startB = new Date(b.start);
        return startA.getTime() - startB.getTime();
      });
    }

    return groupedEvents;
  }

  protected readonly getCurrentLocalDateTime = getCurrentLocalDateTime;
  protected readonly locale = locale;
  protected readonly CalendarView = CalendarView;


}
