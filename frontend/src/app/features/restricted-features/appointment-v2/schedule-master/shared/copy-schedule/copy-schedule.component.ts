import {
	AfterViewInit,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ScheduleMasterSchedulePayload } from "@shared/models/payload/schedule-master-schedule.payload";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ViewScheduleIntervalComponent } from "../view-schedule-interval/view-schedule-interval.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { EMPTY, forkJoin, switchMap } from "rxjs";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { IScheduleMasterStationFilters } from "@shared/models/interfaces/filters/IScheduleMasterStationFilters";
import { GroupSelectSearchComponent } from "@ui/controls/group-select-search/group-select-search.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { GroupSelectSearchForm } from "@ui/controls/group-select-search/group-select-search.form";
import { cloneDeep } from "lodash";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { InputDateComponent } from "../../../../../../ui/controls/input-date/input-date.component";
import { formatDate, formatLocalDate, getCurrentDateTime, getWeekdayFromDate } from "@shared/functions";
import { ScheduleServiceDayEnum } from "@shared/enums/schedule-master.enum";
import { Moment } from "moment";

@Component({
	standalone: true,
	selector: "app-copy-schedule",
	templateUrl: "./copy-schedule.component.html",
	styleUrls: ["./copy-schedule.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }],
	imports: [
    CommonModule,
    IsEmptyPipe,
    DrawerComponent,
    ChipSetComponent,
    InputSlideToggleComponent,
    ButtonComponent,
    IconComponent,
    CardInnerComponent,
    TranslocoModule,
    SelectComponent,
    ChipStatusComponent,
    ViewScheduleIntervalComponent,
    GroupSelectSearchComponent,
    InputDateComponent
]
})
export class CopyScheduleComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("drawerViewSchedule") drawerViewSchComponent: DrawerComponent;
	@ViewChild("doctorSelect") doctorSelect: SelectComponent;
	@ViewChild("hospitalSelect") hospitalSelect: SelectComponent;
	@ViewChild("departmentSelect") departmentSelect: SelectComponent;
	@ViewChild("stationSelect") stationSelect: SelectComponent;
	@Input() data: any;
	@Input() typeStaff: any;
	@Output() close = new EventEmitter<void>();

	newDoctor = new FormControl(null, { validators: [Validators.required] });
	doctorName = new FormControl(null, { validators: [Validators.required] });
  serviceDayControl = new FormControl<string | null>(null, { validators: [Validators.required] });
  serviceDateControl = new FormControl<string | null>(null, { validators: [Validators.required] });
  allowOverBookControl = new FormControl<boolean | null>(null);

	stationGroup = new FormGroup({
		hospital: new FormControl(null, { validators: [Validators.required] }),
		hospital_name: new FormControl(null, { validators: [Validators.required] }),
		department: new FormControl(null, { validators: [Validators.required] }),
		department_name: new FormControl(null, { validators: [Validators.required] }),
		station: new FormControl(null, { validators: [Validators.required] }),
		station_name: new FormControl(null, { validators: [Validators.required] }),
	});

	public statusEnum = StatusEnum;
	public staffUlId: string;
	public isPlan: boolean = true;
	public organizationId: any;
	public nurseStationTypeId: number;
	public selecteddoctorId: any = [];
	public selectedStationId: any = [];
	public weekListBtn = ["Week1", "Week2", "Week3", "Week4", "Week5"];
	public companyDetails: any;
	public pageConfig: ICommonFilters = {
		q: {
			filters: { status: true },
			pageSize: DEFAULT_PAGE_SIZE,
			searches: {
				staffFullName: null,
				staffId: null,
				idCardNumber: null,
				registration: null,
				deptIdUlid: null,
				deptIdUlids: [],
				roleIds: []
			}
		},
		page: 1
	};
	public staffTypes: IMasterData[] = [];
	public isStafReset: boolean = false;
	public isDepartmentReset: boolean = false;
	public isStationReset: boolean = false;

  items: Array<AutoCompleteOption<any>> = [];
  staffTypeId: number;
  staffGroup = new FormGroup<GroupSelectSearchForm>(new GroupSelectSearchForm());
	public facilityResourceType: number;
	public stationType: number;
  public todayDate = getCurrentDateTime();
  public serviceDayOptions: Array<AutoCompleteOption<any>> = [
    { id: ScheduleServiceDayEnum.MONDAY, value: ScheduleServiceDayEnum.MONDAY },
    { id: ScheduleServiceDayEnum.TUESDAY, value: ScheduleServiceDayEnum.TUESDAY },
    { id: ScheduleServiceDayEnum.WEDNESDAY, value: ScheduleServiceDayEnum.WEDNESDAY },
    { id: ScheduleServiceDayEnum.THURSDAY, value: ScheduleServiceDayEnum.THURSDAY },
    { id: ScheduleServiceDayEnum.FRIDAY, value: ScheduleServiceDayEnum.FRIDAY },
    { id: ScheduleServiceDayEnum.SATURDAY, value: ScheduleServiceDayEnum.SATURDAY },
    { id: ScheduleServiceDayEnum.SUNDAY, value: ScheduleServiceDayEnum.SUNDAY },
  ] as any;
  public serviceDayColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[ScheduleServiceDayEnum.MONDAY]: StatusEnum.yellow,
			[ScheduleServiceDayEnum.TUESDAY]: StatusEnum.pink,
      [ScheduleServiceDayEnum.WEDNESDAY]: StatusEnum.cyan,
      [ScheduleServiceDayEnum.THURSDAY]: StatusEnum.orange,
      [ScheduleServiceDayEnum.FRIDAY]: StatusEnum.primary,
      [ScheduleServiceDayEnum.SATURDAY]: StatusEnum.purple,
      [ScheduleServiceDayEnum.SUNDAY]: StatusEnum.error,
		})
	);
  public serviceDayClass: Map<string, string> = new Map(
		Object.entries({
      [ScheduleServiceDayEnum.SUNDAY]: "!bg-warn-100 !text-warn-default",
			[ScheduleServiceDayEnum.MONDAY]: "!bg-yellow-100 !text-yellow-default",
			[ScheduleServiceDayEnum.TUESDAY]: "!bg-pink-100 !text-pink-default",
      [ScheduleServiceDayEnum.WEDNESDAY]: "!bg-cyan-100 !text-cyan-default",
      [ScheduleServiceDayEnum.THURSDAY]: "!bg-orange-100 !text-orange-default",
      [ScheduleServiceDayEnum.FRIDAY]: "!bg-primary-100 !text-primary-default",
      [ScheduleServiceDayEnum.SATURDAY]: "!bg-purple-100 !text-purple-default",
		})
	);

	constructor(
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private scheduleMasterWrapperService: ScheduleMasterWrapperService,
		private utilityService: UtilityService,
		private masterDataService: MasterDataService
	) {
		super();
	}

	ngOnInit(): void {
		this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
			this.staffUlId = params["staffUlId"];
		});

		this.getFacilityStationTypeEnum();
		this.companyDetailsApi();
		this.getStaffTypes();
    this.getStaffType();
		this.getCompanyDetails();
		this.doctorSelect?.loadDataFromServer();
		this.hospitalSelect?.loadDataFromServer();
		this.departmentSelect?.loadDataFromServer();
		this.stationSelect?.loadDataFromServerV2();

		this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.nurseStationTypeId =
						response?.items?.find(item => item.label === FacilityResourceTypesEnum.NURSE_STATION)?.idInt ?? 0;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	ngAfterViewInit(): void {
		this.selecteddoctorId.push(this.data?.schedule_master_obj?.doctor_uuid);
	}

	public toggleDrawer() {
		this.drawerViewSchComponent.toggle();
	}

	public companyDetailsApi = () => {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				switchMap(response => {
					this.companyDetails = response;
					return EMPTY;
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {},
				error: err => {}
			});
	};

	private getStaffTypes() {
		this.staffWrapperService
			.getAllStaffType(true)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.staffTypes = response ?? [];

					const otherStaffs = this.staffTypes.filter(row => row.label != StaffTypeEnum.DOCTOR).map(item => item.idInt);

					if (this.pageConfig.q?.filters) {
						this.pageConfig.q.filters.medicalPartyTypes = otherStaffs;
					} else {
						this.pageConfig.q = {
							...this.pageConfig.q,
							filters: {
								medicalPartyTypes: otherStaffs
							}
						};
					}

					this.isStafReset = !this.isStafReset;
				}
			});
	}

	public hospitalApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
    pageConfig.q.filters = {
      status: true
    }
		return this.opdWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	public departmentApi = (pageConfig: ICommonFilters, search: string) => {
    if(!this.stationGroup.controls.hospital.value) {
      return EMPTY;
    }

		pageConfig.q.selectedIdOnTop = [];
		pageConfig.q.filters = { parentMsoIdUlid: this.stationGroup.controls.hospital.value };
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	public stationApi = (pageConfig: IScheduleMasterStationFilters) => {
    if(!this.stationGroup.controls.department.value) {
      return EMPTY;
    }

		pageConfig = {
			department_uuid: this.stationGroup.controls.department.value,
			page_no: pageConfig.page_no,
			page_size: pageConfig.page_size
		};
		return this.scheduleMasterWrapperService.getStationListForAutoComplete(pageConfig);
	};

	private getFacilityStationTypeEnum() {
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
			});
	}

	public nurseStationApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = {
			departmentIdUlids: [this.stationGroup.controls.department.value ?? ""],
			status: true,
			facilityResourceType: this.facilityResourceType,
			stationType: this.stationType,
		};
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	public setDoctor(data: any) {
		this.newDoctor.setValue(data.id);
		this.doctorName.setValue(data.value);
    this.serviceDayControl.reset();
    this.serviceDateControl.reset();
	}

	public setHospital(data: any) {
		this.stationGroup.patchValue({
			hospital: data.id,
      hospital_name: data.value,
			department: null,
      department_name: null,
			station: null,
			station_name: null,
		});

    this.newDoctor.setValue(null);
    this.doctorName.reset();
    this.serviceDayControl.reset();
    this.serviceDateControl.reset();
    this.isDepartmentReset = !this.isDepartmentReset;
    this.isStationReset = !this.isStationReset;
    this.isStafReset = !this.isStafReset;
	}

	public setDepartment(data: any) {
		this.stationGroup.patchValue({
			department: data.id,
      department_name: data.value,
			station: null,
			station_name: null,
		});
    this.newDoctor.setValue(null);
    this.doctorName.reset();
    this.serviceDayControl.reset();
    this.serviceDateControl.reset();
    this.isStationReset = !this.isStationReset;
    this.isStafReset = !this.isStafReset;
	}

	public setStation(data: any) {
		this.stationGroup.patchValue({
			station: data.id,
      station_name: data.value
		});
    this.doctorName.reset();
    this.serviceDayControl.reset();
    this.serviceDateControl.reset();
	}

	private getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().pipe(this.pickFirstOrUntil()).subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
			}
		});
	}

	public createNewDoctor() {
    this.stationGroup.markAllAsTouched();

    if(this.typeStaff !== 'station') {
      this.newDoctor.markAsTouched();

      if(this.newDoctor.invalid) return;
    }

    if (this.showServiceDayOrDate) {
      this.serviceDayControl.markAsTouched();
      this.serviceDateControl.markAsTouched();

      if (this.serviceDayControl.invalid && this.serviceDateControl.invalid) return;
    }

		if (!this.stationGroup.invalid) {
      const payload = cloneDeep(this.data);
			const allow_over_book =
				this.data?.scheduler_plan_details.find((element: any) => element.hasOwnProperty("allow_over_book")) || {};
      payload.allow_over_book =  Number(this.allowOverBookControl.value ?? !!this.data?.allow_over_book);
			payload.allowed_patients = allow_over_book.allowed_patients;
			payload.slot_duration = allow_over_book.slot_duration?.id;
			payload.note = allow_over_book.note;
			payload.schedule_weeks = this.data.schedule_weeks_list;
			payload.plan_type = this.data.plan_type?.id;
			payload.frequency_type = this.data.frequency_type?.id;
			payload.scheduler_plan_details = this.data.schedule_master_payload.service_dates;
			payload?.scheduler_plan_details.forEach((ele: any) => {
				delete ele["id"];
				delete ele["is_active"];
				delete ele.time_request[0].id;
        ele.service_day = this.serviceDayControl.value ?? ele.service_day;
				ele.service_date = this.serviceDateControl.value
					? formatLocalDate(this.serviceDateControl.value, "DD-MM-YYYY")
					: ele.service_date;
			});
			payload.id = null;

			delete payload["is_active"];
			delete payload["created_at"];
			delete payload["created_by"];
			delete payload["updated_at"];
			delete payload["updated_by"];
			delete payload["updated_by_name"];
			delete payload["full_day_off"];
			delete payload["type"];
			delete payload["created_by_name"];
			delete payload["schedule_master_payload"];
			delete payload["schedule_weeks_list"];

      if(this.typeStaff !== 'station') {
        payload.doctor_uuid = this.newDoctor.value;
        payload.doctor_name = this.doctorName.value;
      }

      const formValues = this.stationGroup.getRawValue();

      const formattedPayload = {
        ...payload,
        hospital_uuid: formValues.hospital,
        hospital_name: formValues.hospital_name,
        department_uuid: formValues.department,
        department_name: formValues.department_name,
        station_uuid: formValues.station,
        station_name: formValues.station_name,
      };

			this.createSchedule(formattedPayload);
		}
	}

  public setWeekDay(date: Moment) {
    this.serviceDayControl.setValue(formatDate(date.toDate(), "dddd"));
  }

	public fetchScheduleData() {
		this.scheduleMasterWrapperService
			.getScheduleById(this.data.schedule_master_obj.id)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (res: any) => {
					this.data = res?.data ?? null;
				},
				error: err => {
					console.log(err);

					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	public createSchedule(payload: ScheduleMasterSchedulePayload) {
		const createSchedule = payload.doctor_uuid
			? this.scheduleMasterWrapperService.createDoctorSchedule(payload)
			: this.scheduleMasterWrapperService.createStationSchedule(payload);

		createSchedule.pipe(this.pickFirstOrUntil()).subscribe({
			next: () => {
				const message = this.translocoService.translate("schedule_created_successfully", {}, "scheduleMaster");
				this.utilityService.showSnackBarCloseLabel(message);
        this.stationGroup.reset();
        this.stationGroup.markAsPristine();
        this.newDoctor.reset();
        this.newDoctor.markAsPristine();
        this.doctorName.reset();
        this.doctorName.markAsPristine();
        this.serviceDateControl.reset();
        this.serviceDateControl.markAsPristine();
        this.serviceDayControl.reset();
        this.serviceDayControl.markAsPristine();
        this.allowOverBookControl.reset();
        this.allowOverBookControl.markAsPristine();
				this.toggleDrawer();
				this.close.emit();
			},
			error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
		});
	}

  getStaffType = () => {
		this.staffWrapperService
			.getAllStaffType(true)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (items = []) => {
					const doctors = [];
					const otherMedStaff = [];

					for (const staffType of items) {
						if (staffType.label === "Doctor") {
							doctors.push(staffType.idInt);
						} else {
							otherMedStaff.push(staffType.idInt);
						}
					}

					this.items = [
						{
							id: "doctor",
							value: "Doctor",
							data: doctors
						},
						{
							id: "Other Med.Staff",
							value: "Other Med.Staff",
							data: otherMedStaff
						}
					];
          this.staffGroup.controls.selectedItemId.setValue(this.items[0].id);
          this.staffTypeId = this.items[0].id;
				}
			});
	};

  onStaffTypeChanged = (value: any) => {
    this.isStafReset = !this.isStafReset;
    this.newDoctor.reset();
		this.staffTypeId = value.selectedItemId;
	};

	getStaff = (pageConfig: ICommonFilters, search?: string) => {
    if(!this.stationGroup.controls.department.value) {
      return EMPTY;
    }
		const data = this.items.find(item => item.id === this.staffTypeId)?.data;
		const filters = {
			status: true,
			organizationIdUlid: this.organizationId,
			medicalPartyTypes: data,
      department: this.stationGroup.controls.department.value
		};

		const searches = { staffFullName: search };

    const updatedFilter: ICommonFilters = {
			...pageConfig,
      page: pageConfig.page ?? 1,
			q: { ...pageConfig.q, filters, searches, selectedIdOnTop: [], pageSize: pageConfig.q.pageSize ?? DEFAULT_PAGE_SIZE }
		};

		return this.staffWrapperService.getAllStaffAutoComplete(this.organizationId, updatedFilter);
	};

  get showServiceDayOrDate(): boolean {
    const stationNameMatches = this.data?.station_name && this.stationGroup.controls.station_name.value
        && this.data.station_name === this.stationGroup.controls.station_name.value;

    const doctorNameMatches = this.data?.doctor_name && this.doctorName.value
        && this.data.doctor_name === this.doctorName.value;

    return stationNameMatches || doctorNameMatches;
  }

  public getDayClass(date: string | Date | null) {
		if(date) {
			const serviceDayClassArray = Array.from(this.serviceDayClass);

			const weekDay = getWeekdayFromDate(date.toString());

			const styleClass = serviceDayClassArray[weekDay][1];

			return styleClass;
		}

		return "";
  }
}
