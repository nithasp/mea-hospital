import { dateClassFormatter, formatLocalDate, getAddress, getCurrentLocalDateTime, getNumberOfSlots, getRadioButtonInfoFromMasterData, roundToNearestSlot, translateFullName } from '@shared/functions';
import { CheckDuplicateAppointmentDialogComponent, ICheckDuplicateAppointmentDialogInput } from './../../../../appointment-v2/appointment-management/existing-patient-appointment-info/shared/check-duplicate-appointment-dialog/check-duplicate-appointment-dialog.component';
import { AfterViewInit, ChangeDetectorRef, Component, ComponentRef, EventEmitter, Input, OnChanges, OnInit, Output, QueryList, SimpleChanges, ViewChild, ViewChildren, ViewContainerRef } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { DateFilterFn, MatCalendarCellCssClasses } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { AptCalendarLegendsComponent } from '@shared/components/feature/apt-calendar-legends/apt-calendar-legends.component';
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from '@shared/constants/date-time';
import { DIALOG_WIDTH_LG, MODAL_WIDTH, MODAL_WIDTH_SM } from '@shared/constants/utility';
import { AppointmentStatusV2Enum } from '@shared/enums/appointment-status-v2.enum';
import { AppointmentTypeEnum } from '@shared/enums/appointment-type.enum';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { FacilityResourceTypesEnum } from '@shared/enums/facility-resource-types.enum';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { NurseStationTypeEnum } from '@shared/enums/nurse-station-type.enum';
import { PatientAppointmentStatusEnum } from '@shared/enums/patient-appointment.enum';
import { RegistrationStatusEnum } from '@shared/enums/registration-status.enum';
import { DutyTypeEnum } from '@shared/enums/schedule-master.enum';
import { ShortcutEnum } from '@shared/enums/shortcut.enum';
import { VisitTypeEnum } from '@shared/enums/visit-types.enm';
import { addDurationWIthFormat, formatDate, formatDateTime, formatLocalDateTime, formatTime, generateTimeSlots, getCurrentDateTime, getLocalEndOfMonthByFormat, getNumberFromString, getStartOfMonth, isSame, isSameDay } from '@shared/functions';
import { PatientAppointmentForm, PatientAppointmentFormModel } from '@shared/models/forms/patient-appointment.form';
import { PatientOrderForm } from '@shared/models/forms/patient-order.form';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { IAppointmentManagementFilters } from '@shared/models/interfaces/filters/IAppointmentManagementFilters';
import { ISchedulePlanFilters } from '@shared/models/interfaces/filters/IScheduleMasterStaffFilters';
import { PatientAppointmentPayload } from '@shared/models/payload/patient-appointment.payload';
import { AppointmentManagementViewModel } from '@shared/models/view/appointment-management.view';
import { EnumV2ViewModel } from '@shared/models/view/enum-v2.view';
import { DiagnosisViewModel } from '@shared/models/view/examination-note.view';
import { ScheduleAppointmentViewModal } from '@shared/models/view/schedule-appointment.view';
import { VisitViewModel } from '@shared/models/view/visit.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { IPDRequestStateService } from '@shared/services/local-services/state/ipd-request-state.service';
import { OPDRequestStateService } from '@shared/services/local-services/state/opd-request-state.service';
import { AppointmentManagementWrapperService } from '@shared/services/local-services/wrapper/appointment-management-wrapper.service';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { ScheduleMasterWrapperService } from '@shared/services/local-services/wrapper/schedule-master-wrapper.service';
import { SelectComponent } from '@ui/controls/select/select.component';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { endOfDay } from 'date-fns';
import { isEmpty, sortBy, sumBy } from 'lodash';
import { Observable, Subject, catchError, filter, finalize, forkJoin, map, merge, of, switchMap, EMPTY } from 'rxjs';
import { CheckSameDateAppointmentDialogComponent, ICheckSameDateAppointmentDialogInput } from 'src/app/features/restricted-features/appointment-v2/appointment-management/existing-patient-appointment-info/shared/check-same-date-appointment-dialog/check-same-date-appointment-dialog.component';
import { RescheduleDialogComponent } from 'src/app/features/restricted-features/appointment-v2/appointment-management/scheduled/shared/reschedule-dialog/reschedule-dialog.component';
import { OpdVisitTypeEnum } from '@shared/enums/opd-visit-type.enum';
import { IMasterData } from '@shared/models/interfaces/base/IMasterData';
import { TelemedShippingTypeEnum } from '@shared/enums/telemed-shipping-type.enum';
import { IRadio } from '@ui/controls/input-radio/input-radio.interfaces';
import { AddressTranslationPipe } from '@shared/pipes/address-translation.pipe';
import { PatientOrderMedicationPayload } from '@shared/models/payload/patient-order-medication.payload';

@Component({
  selector: 'app-appointment-create-form',
  templateUrl: './appointment-create-form.component.html',
  styleUrls: ['./appointment-create-form.component.scss']
})
export class AppointmentCreateFormComponent extends BaseComponent implements OnInit, OnChanges {
  @ViewChild("hospital") hospital: SelectComponent;
  @ViewChild("department") department: SelectComponent;
	@ViewChild("nurseStation") nurseStation: SelectComponent;
	@ViewChild("doctor") doctor: SelectComponent;

  @Output() submitPatientAppointment: EventEmitter<{ payload: PatientAppointmentPayload, patientOrderFormValue: any }> = new EventEmitter<{ payload: PatientAppointmentPayload, patientOrderFormValue: any }>();
  @Input() formState$: Subject<{ isReset?: boolean, isUpdate?: boolean }>;
  @Input() patientAppointmentForm: FormGroup<PatientAppointmentForm>;
  @Input() appointmentTypeEnumOptions: Array<AutoCompleteOption<any>>;
  @Input() appointmentSourceOptions: Array<AutoCompleteOption<any>>;
  @Input() leadSourceEnumOptions: Array<AutoCompleteOption<any>>;
  @Input() selectedPatientAppIndex: number;
  @Input() patientOrderForm: FormGroup<PatientOrderForm>;
  @Input() reloadTimeSlot: boolean;
  @Input() principalDiagnosis: DiagnosisViewModel | null;
	@Input() appointmentStatuses: AutoCompleteOption<any>[]
  @Input() isRecreate: boolean = false;
  @ViewChildren('dateInput') dateInputs!: QueryList<any>;


  public visitDetail: VisitViewModel;
  public isEnumDataLoading: boolean = false;
	public facilityResourceType: number;
	public stationType: number;
  public organizationId: string;

  public todayDate = getCurrentDateTime();
  public slotOptions = generateTimeSlots("00:00", "24:00");
  startTime : string | null;
  endTime : string | null;
  appointmentDate: string | null;
  public customPeriodType:Array<AutoCompleteOption<any>> = [
    {
      id: 'day',
      value: "Days",
      data: "day",
    },
    {
      id: 'week',
      value: "Weeks",
      data: "week",
    },
    {
      id: 'month',
      value: "Months",
      data: "month",
    },
    {
      id: 'year',
      value: "Years",
      data: "year",
    },
  ];

  public customTimeCount: FormControl<number> = new FormControl();
	public customTimeType: FormControl<number> = new FormControl();
  public shortcutEnum = ShortcutEnum;
  public appointmentSourceForm: FormControl<string> = new FormControl();
  public doctorSlotForm: FormControl<number | null> = new FormControl(null, { validators: [Validators.required], nonNullable: true });
  public resetPreOrder = { formReset: false };

	private _registrationStatusId: number;
  public isSlotReset: boolean = false;
  private curMonthSchedule: ScheduleAppointmentViewModal[] = [];
  public filterDate: DateFilterFn<Date | null>;
  public dateClass: (date: Date) => MatCalendarCellCssClasses;
  private currentRoute: string;
  public datePickerFooter: ComponentRef<AptCalendarLegendsComponent>;
	public isCheckingApt: boolean = false;
	public isMultipleDateSlots:boolean = false;
	public MultipleDateSlotsLength:number = 0;
  public rescheduled: boolean = false;
  public dateIndex: number = -1;
  public doctorUuid: string | null;
  public stationUuid: string | null;
  protected appointmentTypeEnum = AppointmentTypeEnum;
  public isAddSeriesAptDisabled: boolean = false;
  public showShippingOption: boolean = false;
  public shippingOption: IMasterData[] = [];
  public shippingOptionType: IRadio[] = [];
  public showPrimaryAddressControl: boolean = false;
  filteredStatuses: number[] = [];
  public patientPrimaryAddress: string | null;

  constructor(
    public fb: FormBuilder,
    private opdWrapperService: OpdWrapperService,
    private hospitalWrapperService: HospitalWrapperService,
    private masterDataService: MasterDataService,
    private companyWrapperService: CompanyWrapperService,
    private _utilityService: UtilityService,
		private _sharedWrapperService: SharedWrapperService,
    private _scheduleMasterWrapperService: ScheduleMasterWrapperService,
    private _cdr: ChangeDetectorRef,
    private _opdRequestStateService: OPDRequestStateService,
    private _ipdRequestStateService: IPDRequestStateService,
    private router: Router,
    private _ViewContainerRef: ViewContainerRef,
		private _appointmentManagementWrapperService: AppointmentManagementWrapperService,
		private _matDialog: MatDialog,
		private _translocoService: TranslocoService,
    private OPDRequestStateService: OPDRequestStateService,
    private addressTranslationPipe: AddressTranslationPipe,
    private activatedRoute: ActivatedRoute
  ) {
    super();
    this.dateTimeForm = this.fb.group({
      dateTimeFields: this.fb.array([])
	  });

    this._getAppointmentEnum();
  }

  ngOnInit(): void {
    this.datePickerFooter = this._ViewContainerRef.createComponent(AptCalendarLegendsComponent)

    this.visitStateListener();
    this.getFacilityStationTypeEnum();
    this.getCompanyDetails();
    this.formStateListener();
    this.filterAppointmentStatuses()
    this.getShippingOptions();
    this.OPDRequestStateService.currentOPDVisit?.patientData.addresses.forEach(address =>{
      this.showPrimaryAddressControl = address ? true : false;
      if(address.isPrimaryAddress){
        const { addressLine1,addressLine2,addressLine3,postalCode} = address
        const subDistrict = address.subDistrictValue
        const district = address.districtValue
        const province = address.provinceValue
        const country = address.countryValue
        this.patientPrimaryAddress = getAddress(addressLine1,addressLine2,addressLine3,subDistrict,district,province,country,postalCode);
        this.patientAppointmentForm.controls.telemedShippingPrimaryAddress.setValue(this.patientPrimaryAddress);
      }
    })
  }

  dateTimeForm: FormGroup<any>;

  get dateTimeFields(): FormArray {
    return this.dateTimeForm.get('dateTimeFields') as FormArray;
  }

  get FormDate ():any {
	  return formatLocalDateTime(this.patientAppointmentForm.value.appointment_date as string, DAYJS_DATE_FORMAT);
  }
  get isAddMode(): boolean {
    return this.selectedPatientAppIndex < 0;
  }

  get SetMinDate() {
    if(this.appointmentDate){
      const appointmentDate = new Date(this.appointmentDate.split('-').reverse().join('-'));
      const todayDate = new Date(this.todayDate.split("T")[0]);
      if(appointmentDate.getTime() > todayDate.getTime()){
        return this.todayDate;
      }
      return this.appointmentDate;
    }else{
      return this.todayDate;
    }

  }
  private filterAppointmentStatuses() {
    this.filteredStatuses = this.appointmentStatuses
        .filter(data =>
            data.value === AppointmentStatusV2Enum.SCHEDULED ||
            data.value === AppointmentStatusV2Enum.RESCHEDULED
        )
        .map(data => data.id);
}

public getShippingOptions() {
  this.masterDataService
    .getMasterTypes(MasterDataEnum.TELEMED_SHIPPING_TYPE)
    .pipe(this.pickFirstOrUntil())
    .subscribe({
      next: response => {
        this.shippingOption = response.items;
        this.shippingOptionType = response.items.map(type => getRadioButtonInfoFromMasterData(type));
      }
    });
}


  private visitStateListener() {
    this.currentRoute = this.router.routerState.snapshot.url;
    if (this.currentRoute.includes("doctor-opd") || this.currentRoute.includes("nurse-opd") || this.currentRoute.includes("operation")) {
			this._opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.visitDetail = res;
          this.initiatePage();
				}
			})
		}
		else if (this.currentRoute.includes("ipd-nurse") || this.currentRoute.includes("ipd-doctor")) {
			this._ipdRequestStateService._currentIPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.visitDetail = res;
          this.initiatePage();
				}
			})
		}

    if (this.activatedRoute.snapshot.data["source_module"] === "lab-appointment") {
			merge(this._opdRequestStateService._currentOPDVisit$, this._ipdRequestStateService._currentIPDVisit$)
				.pipe(this.pickUntil())
				.subscribe(res => {
					if (res) {
						this.visitDetail = res;
						this.initiatePage();
					}
				});
		}
  }

  private formStateListener() {
    this.formState$.pipe(this.pickUntil()).subscribe((res) => {
      res.isReset ? this.resetAppointmentCreateForm() : "";
      if (res.isUpdate) {
        // this.doctorSlotForm.setValue(this.slotOptions.find(_x => _x.data.start_time == this.patientAppointmentForm.controls.appointment_start_time.value)?.id ?? null);
        this.startTime = formatTime(this.patientAppointmentForm.controls.appointment_start_time.value!);
        this.endTime = formatTime(this.patientAppointmentForm.controls.appointment_end_time.value!);
        this.appointmentDate = formatLocalDateTime(this.patientAppointmentForm.controls.appointment_date.value!,DAYJS_DATE_FORMAT);
        // this.monthChanged(this.appointmentDate);
        this.doctorUuid = this.patientAppointmentForm.controls.doctor_uuid.value;
        this.stationUuid = this.patientAppointmentForm.controls.station_uuid.value;
        this.loadDropdownAPI();
      };
    });
  }

  addDateTimeField() {
    const dateTimeGroup = this.fb.group({
      date: ['', Validators.required],
      start_time: ['', Validators.required],
      end_time: ['', Validators.required],
      is_slot_reset: [false],
      is_duplicate: [false],
      schedule_doctor_id: [null],
      schedule_station_id: [null],
    });
    this.dateTimeFields.push(dateTimeGroup);
    this.MultipleDateSlotsLength = this.dateTimeFields.value.length;
    this.patientOrderForm = this.fb.group(new PatientOrderForm());
    this.isAddSeriesAptDisabled = true;
    this._cdr.detectChanges();
  }

  removeDateTimeField(index: number): void {
    this.dateTimeFields.removeAt(index);
	  this.MultipleDateSlotsLength = this.dateTimeFields.value.length;

    if(
      this.MultipleDateSlotsLength === 0 ||
      this.dateTimeFields.getRawValue().every(_row => _row.is_duplicate === false)
    ) this.isAddSeriesAptDisabled = false;
  }

  clearAllFieldSlots(){
    this.dateTimeFields.reset();

    this.dateTimeFields.value.forEach((remove:any,index:number) => {
      this.removeDateTimeField(index)
    });
    this.MultipleDateSlotsLength = 0;
  }

  onDateChangeSlots(event:any,index:number){
    this.dateIndex = index;
    this.dateTimeFields.at(index).get('is_slot_reset')?.setValue(!this.dateTimeFields.at(index).get('is_slot_reset')?.value);
    this.dateTimeFields.at(index).get('date')?.setValue(event);
  }

  onTimeChangeSlots(event: any, index: number) {
    if (isEmpty(event)) return;
   const { appointment_date: mainDate, appointment_start_time: mainStartTime, appointment_end_time: mainEndTime } = this.patientAppointmentForm.value;
    const formattedMainDate = formatDate(mainDate as string);
    const { start_time: currentStartTime, end_time: currentEndTime } = event.data;
    const formattedCurrentStartTime = formatTime(currentStartTime);
    const formattedCurrentEndTime = formatTime(currentEndTime);

    this.dateTimeFields.at(index).patchValue({
        start_time: formattedCurrentStartTime,
        end_time: formattedCurrentEndTime
    });

    const allAppointments = [
        ...this.dateTimeFields.value.map((item: { date: string | Date; start_time: any; end_time: any; }) => ({
            date:formatDate(item.date),
            start_time: item.start_time,
            end_time: item.end_time
        })),
        {
            date: formattedMainDate,
            start_time: formattedCurrentStartTime,
            end_time: formattedCurrentEndTime
        }
    ];

    const seen = new Set<string>();
    let isDuplicateFound = false;

    for (const appointment of allAppointments) {
        const key = `${appointment.date}-${appointment.start_time}-${appointment.end_time}`;
        if (seen.has(key)) {
            isDuplicateFound = true;
            break;
        }
        seen.add(key);
    }
    this.isAddSeriesAptDisabled = isDuplicateFound;
    this.dateTimeFields.at(index).patchValue({ is_duplicate: isDuplicateFound });
     const scheduleId = event?.data?.metaData?.id;
    if (this.patientAppointmentForm.value.doctor_uuid) {
        this.dateTimeFields.at(index).get("schedule_doctor_id")?.setValue(scheduleId);
    } else {
        this.dateTimeFields.at(index).get("schedule_station_id")?.setValue(scheduleId);
    }
}

  private initiatePage() {
    this.updateDefaultValues();
		this.updateEnumDefaultValues();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['appointmentTypeEnumOptions']?.previousValue !== changes['appointmentTypeEnumOptions']?.currentValue) {
      this.updateEnumDefaultValues();
    }
  }

  public updateDefaultValues() {
    this.patientAppointmentForm.patchValue({
      patient_id: +this.visitDetail.patientId,
      patient_uuid: this.visitDetail.patientIdUlid,
      patient_name: this.visitDetail.patientFullName,
      parent_visit_uuid: this.visitDetail.visitIdUlid,
      parent_visit_number: this.visitDetail.visitId,
      hospital_uuid: this.visitDetail.institutionId?.toString() ?? "",
      hospital_name: this.visitDetail.institutionName?.toString() ?? "",
      department_uuid: this.visitDetail.deptIdUlid?.toString() ?? "",
      department_name: this.visitDetail.deptName?.toString() ?? "",
      station_uuid: this.visitDetail.nurseStationId?.toString() ?? "",
      station_name: this.visitDetail.nurseStationValue?.toString() ?? "",
      doctor_uuid: this.visitDetail?.doctor?.idUlid,
      doctor_name: this.visitDetail?.doctor ? translateFullName(this.visitDetail?.doctor) : "",
      citizen_id: this.visitDetail.citizenId,
      passport_id: this.visitDetail.passportId
    });
  }

  public updateEnumDefaultValues() {
    const appointmentSourceDefaultValue: any = this.appointmentSourceOptions.find(_x => _x.value === this.visitDetail?.visitOriginValue) ?? {};
    this.appointmentSourceForm.setValue(appointmentSourceDefaultValue.value);
    this.patientAppointmentForm.controls.appointment_source.setValue(appointmentSourceDefaultValue.id);

    const appointmentTypeDefaultValue: AutoCompleteOption<EnumV2ViewModel> | null = this.appointmentTypeEnumOptions.find(_x => _x.value === AppointmentTypeEnum.FOLLOW_UP) ?? null;
    this.patientAppointmentForm.controls.appointment_type.setValue(appointmentTypeDefaultValue?.id);
    this.patientAppointmentForm.controls.appointment_type_value.setValue((appointmentTypeDefaultValue?.value ?? "") as string);

    const leadSourceDefaultValue: any = this.leadSourceEnumOptions.find(_x => _x.value === "NA")?.id ?? null;
    this.patientAppointmentForm.controls.lead_source.setValue(leadSourceDefaultValue);
  }

  private loadDropdownAPI() {
    this.department.loadDataFromServer();
    this.nurseStation.loadDataFromServer();
    this.doctor.loadDataFromServer();
  }

  private getFacilityStationTypeEnum() {
    this.isEnumDataLoading = true;
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe()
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

  private getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
        this.patientAppointmentForm.controls.organization_uuid.setValue(this.organizationId);
			}
		});
	}

  public hospitalListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = this.patientAppointmentForm.value.hospital_uuid
			? [this.patientAppointmentForm.value.hospital_uuid]
			: undefined;
		pageConfig.q.selectedIdOnTop = [];
		pageConfig.q.searches = { ...pageConfig.q.searches, title: search };
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getBothHospitalsAndClinicForAutoCompleteDropdown(pageConfig);
	};

  public departmentListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
    pageConfig.q.filters = { parentMsoIdUlid: this.patientAppointmentForm.controls.hospital_uuid.value };
    if (!this.patientAppointmentForm.controls.hospital_uuid.value) return EMPTY;
		return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	public nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
    if(this.stationUuid){
		  pageConfig.q.selectedIdOnTop = [this.stationUuid];
    }else{
		  pageConfig.q.selectedIdOnTop = this.patientAppointmentForm.value.station_uuid ? [this.patientAppointmentForm.value.station_uuid] : [];
    }
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.filters = {
			departmentIdUlids: [this.patientAppointmentForm.controls.department_uuid.value ?? ""],
			facilityResourceType: this.facilityResourceType,
			status: true
		};

		pageConfig.q.orSearches = {
			hospital: this.patientAppointmentForm.controls.hospital_uuid.value,
			clinic: this.patientAppointmentForm.controls.hospital_uuid.value
		};

    if (!this.patientAppointmentForm.controls.department_uuid.value) return EMPTY;
		return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
	};

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
    this.monthChanged(getStartOfMonth(undefined, "DD-MM-YYYY"));
    if(this.patientAppointmentForm.controls.doctor_uuid.value){
		  pageConfig.q.selectedIdOnTop = [this.patientAppointmentForm.controls.doctor_uuid.value];
    }else{
		  pageConfig.q.selectedIdOnTop = [];
    }
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		pageConfig.q.filters = { department: this.patientAppointmentForm.controls.department_uuid.value ?? "", status: true };

		pageConfig.q.orSearches = {
			hospital: this.patientAppointmentForm.controls.hospital_uuid.value,
			clinic: this.patientAppointmentForm.controls.hospital_uuid.value
		};

    if (!this.patientAppointmentForm.controls.department_uuid.value) return EMPTY;
		return this.opdWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe();
	};

  public hospitalSelectionChanges(data: any) {
		this.patientAppointmentForm.controls.hospital_name.setValue(data.value);
		this.patientAppointmentForm.controls.department_uuid.reset();
		this.patientAppointmentForm.controls.department_name.reset();
		this.patientAppointmentForm.controls.station_uuid.reset();
		this.patientAppointmentForm.controls.station_name.reset();
    this.patientAppointmentForm.controls.doctor_uuid.reset();
		this.patientAppointmentForm.controls.doctor_name.reset();
		this.department.loadDataFromServer();
    this.nurseStation.loadDataFromServer();
    this.doctor.loadDataFromServer();
	}

  public departmentSelectionChanges(data: any) {
		this.patientAppointmentForm.controls.department_name.setValue(data.value);
		this.patientAppointmentForm.controls.station_uuid.reset();
    this.patientAppointmentForm.controls.station_name.reset();
    this.patientAppointmentForm.controls.doctor_uuid.reset();
		this.patientAppointmentForm.controls.doctor_name.reset();
		this.nurseStation.loadDataFromServer();
    this.doctor.loadDataFromServer();
	}

  public nurseStationSelectionChanges(data: any) {
		this.patientAppointmentForm.controls.station_name.setValue(data.value);
    this.patientAppointmentForm.controls.station_contact_number.setValue(data?.data?.phoneNum as string);
    this.isSlotReset = !this.isSlotReset;
		this.monthChanged(getStartOfMonth(undefined, "DD-MM-YYYY"));
	}

  public doctorSelectionChanges(data: any) {
    if(!data?.id) this.patientAppointmentForm.controls.doctor_uuid.setValue(null);
		this.patientAppointmentForm.controls.doctor_name.setValue(data?.value);
    this.isSlotReset = !this.isSlotReset;
    this.patientAppointmentForm.controls.appointment_date.reset();
	  this.clearAllFieldSlots();
    this.monthChanged(getStartOfMonth(undefined, "DD-MM-YYYY"));
	}

  public setNurseStationInitialValue(data: any) {
		this.patientAppointmentForm.controls.station_name.setValue(data.value);
    if(!this.patientAppointmentForm.controls.station_contact_number.value){
      this.patientAppointmentForm.controls.station_contact_number.setValue(`${data?.data?.countryCode ?? ""} ${data?.data?.phoneNum ?? ""}` as string);
    }
	}

  public setDoctorInitialValue(data: any) {
    if(data?.id) this.patientAppointmentForm.controls.doctor_name.setValue(data?.value);
    else this.patientAppointmentForm.controls.doctor_uuid.setValue(null);
    this.monthChanged(getStartOfMonth(undefined, "DD-MM-YYYY"));
	}

  public doctorSlotChanged(value:any) {

    this.patientAppointmentForm.controls.appointment_start_time.setValue(value.data?.start_time);
    this.patientAppointmentForm.controls.appointment_end_time.setValue(value.data?.end_time);

    if (this.patientAppointmentForm.value.doctor_uuid) {
      this.patientAppointmentForm.controls.schedule_doctor_id.setValue(value?.data?.metaData?.id);
    } else {
      this.patientAppointmentForm.controls.schedule_station_id.setValue(value?.data?.metaData?.id);
    }

		if(value?.data?.metaData?.room_details?.id_ulid) {
			this.patientAppointmentForm.patchValue({
				room_number: value?.data?.metaData?.room_details?.id_ulid ?? null,
				room_name: value?.data?.metaData?.room_details?.title ?? null
			});
		}
  }

  public setAptTypeValue(data: AutoCompleteOption<EnumV2ViewModel>) {
    this.patientAppointmentForm.controls.appointment_type_value.setValue(data.value as string);

    if (data?.value === OpdVisitTypeEnum.TELEMED) {
      this.showShippingOption = true;
      this.setDefaultTelemedShipping();
    } else {
      this.showShippingOption = false;
      this.resetTelemedShippingControls();
    }
  }

  private setDefaultTelemedShipping() {
		if (this.shippingOption.length > 0) {
			const defaultShippingOption = this.shippingOption.find(item => item.label === TelemedShippingTypeEnum.PICKUP);
			this.patientAppointmentForm.patchValue(
				{
					telemedShippingType: defaultShippingOption?.idInt || this.shippingOption[0]?.idInt,
					telemedShippingTypeValue: defaultShippingOption?.label || this.shippingOption[0]?.label
				},
				{ emitEvent: false }
			);
		}
	}

  private resetTelemedShippingControls() {
    if (!this.showShippingOption) {
      this.patientAppointmentForm.controls.telemedShippingType.reset();
      this.patientAppointmentForm.controls.postalServiceType.reset();
      this.patientAppointmentForm.controls.telemedShippingTypeValue.reset();
      this.patientAppointmentForm.controls.telemedShippingOutlet.reset();
      this.patientAppointmentForm.controls.telemedShippingPrimaryAddress.reset();
      this.patientAppointmentForm.controls.telemedShippingAddress.reset();
      this.patientAppointmentForm.controls.telemedShippingPrimaryAddress.setValidators([]);
      this.patientAppointmentForm.controls.telemedShippingPrimaryAddress.updateValueAndValidity();
      this.patientAppointmentForm.controls.telemedShippingAddress.setValidators([]);
      this.patientAppointmentForm.controls.telemedShippingAddress.updateValueAndValidity();
    }
	}

  public setAppointmentDateFromCustom() {
    if(this.customTimeCount.value && this.customTimeType.value) {
      const value = addDurationWIthFormat(new Date().toString(), this.customTimeCount.value, this.customTimeType.value as any)
      this.patientAppointmentForm.controls.appointment_date.setValue(value);
			this.patientAppointmentForm.controls.appointment_date.markAsTouched();
    }
  }

  public onAppointmentNoteClick(note: string) {
    this.patientAppointmentForm.controls.appointment_note.setValue(note);
  }

  public submitForm() {
    // this.patientOrderForm.invalid
    if (this.patientAppointmentForm.invalid || this.doctorSlotForm.invalid) {
      this.patientAppointmentForm.markAllAsTouched();
      this.doctorSlotForm.markAllAsTouched();
      // this.patientOrderForm.markAllAsTouched();
      this._utilityService.scrollToError();
      return;
    }
    const payload = PatientAppointmentPayload.mapFromFormModel(this.patientAppointmentForm.value as PatientAppointmentFormModel, this._registrationStatusId);
    if(payload.id && this.rescheduled){
      payload.appointment_status = "rescheduled";
    }
    const preOrderData: any = this.patientOrderForm.value ?? {};
    preOrderData.medication?.items.forEach((ele: any) => {
      ele.prescription_item.forEach((data: any) => {
        data.intake_options = data.intake_options.map((item: any) => {
          return {
            "intake_option_id": item
          };
        });
      });
    });


    preOrderData.lab?.items.forEach((ele: any) => {
      ele['lab_id'] = ele.lab_item_id
    });

    preOrderData.procedure?.items.forEach((ele: any) => {
      ele['service_id'] = ele.procedure_id
    });

    preOrderData['lab_items'] = preOrderData.lab?.items;
    preOrderData['supply_items'] = preOrderData.supply?.items;
    preOrderData['service_items'] = preOrderData.procedure?.items;
    preOrderData['medication'] = preOrderData.medication?.items;
    preOrderData['radiology_items'] = preOrderData.radiology?.items;
    preOrderData['nutrition'] = preOrderData.nutrition?.items;

    this.deleteExcept(preOrderData, ['lab_items', 'supply_items', 'service_items', 'medication', 'radiology_items', 'nutrition']);
    // preOrderData['medication'] = preOrderData['medication'].map((item: any) => {
    //   return PatientOrderMedicationPayload.mapFromFormModel(item);
    //   // this.deleteExcept(item, ['batch_options', 'batchLoading', 'selected_drug_item']);
    // })
    // // console.log(preOrderData['medication']);  
    payload.pre_order_request = preOrderData;
    this.submitPatientAppointment.emit({ payload: payload, patientOrderFormValue: this.patientOrderForm.value });
	if (this.MultipleDateSlotsLength === 0) this.resetAppointmentCreateForm();
	if (this.MultipleDateSlotsLength !== 0) this.dateTimeFieldsCall(this.dateTimeFields.value,preOrderData);
  }

  public submitFormMultiple(data:any,preOrderData:any) {
    const payload = PatientAppointmentPayload.mapFromFormModel(data as PatientAppointmentFormModel, this._registrationStatusId);
    if(payload.id && this.rescheduled){
      payload.appointment_status = "rescheduled";
    }
    payload.pre_order_request = preOrderData;
    this.submitPatientAppointment.emit({ payload: payload, patientOrderFormValue: this.patientOrderForm.value });
	if (this.MultipleDateSlotsLength === 0) this.resetAppointmentCreateForm();

  }

  public extractData(array: any, keysToExtract: any, newKeys: any) {
    array.forEach((obj: any) => {
      const extractedValues: any = {};
      keysToExtract.forEach((key: any, index: any) => {
        extractedValues[newKeys[index]] = obj[key];
      });

      Object.keys(obj).forEach(key => {
        if (!newKeys.includes(key)) {
          delete obj[key];
        }
      });

      Object.assign(obj, extractedValues);
    });
  }

  public deleteExcept(obj: any, keysToKeep: any) {
    for (let key in obj) {
      if (!keysToKeep.includes(key)) {
        delete obj[key];
      }
    }

    for (let key in obj) {
      if (Array.isArray(obj[key]) && obj[key].length === 0) {
        delete obj[key];
      }
    }
  }

  public resetAppointmentCreateForm() {
    this.customTimeCount.reset();
    this.doctorSlotForm.reset();
    this.patientAppointmentForm.reset();
    this.patientAppointmentForm.controls.organization_uuid.setValue(this.organizationId);
    this.updateDefaultValues();
    this.updateEnumDefaultValues();
	this.clearAllFieldSlots();
	setTimeout(() => {
		this.resetPreOrder = { formReset: true };
		this.patientOrderForm = this.fb.group(new PatientOrderForm());
	}, 3000);
  }

  private _getAppointmentEnum(): void {
		this._sharedWrapperService
			.getEnumType({
				enum_type: EnumTypesApiEnum.PATIENT_REGISTRATION_STATUS
			})
			.pipe()
			.subscribe({
				next: (registrationStatus) => {
					this._registrationStatusId = registrationStatus.find(
						element => element.value === RegistrationStatusEnum.REGISTERED
					)?.id;
				}
			});
	}

  public onDateChanges(data?: any): void {
		this.patientAppointmentForm.controls.appointment_start_time.reset();
		this.patientAppointmentForm.controls.appointment_end_time.reset();
		this.isSlotReset = !this.isSlotReset;
	}

  protected timeSlotListApi = (pageConfig: ICommonFilters, search: string) => {
		const customFilter: ISchedulePlanFilters = {
			is_active: 1,
			date_range: {
				type: "exact",
				date: this.patientAppointmentForm.value.appointment_date
					? formatLocalDateTime(this.patientAppointmentForm.value.appointment_date!, DAYJS_DATE_FORMAT)
					: getCurrentDateTime("DD-MM-YYYY").toString()
			},
			department_uuid: this.patientAppointmentForm.value.department_uuid ?? undefined,
			doctor_uuid: this.patientAppointmentForm.value.doctor_uuid
				? [this.patientAppointmentForm.value.doctor_uuid!]
				: undefined,
			station_uuid: this.patientAppointmentForm.value.station_uuid
				? this.patientAppointmentForm.value.station_uuid
				: undefined
		};

		let obs$: Observable<any> = of([]);

    if(!this.patientAppointmentForm.controls.appointment_date.value) return obs$;

		if (this.patientAppointmentForm.value.doctor_uuid) {
			obs$ = this._scheduleMasterWrapperService.getScheduledAppointmentList(customFilter);
		} else if (this.patientAppointmentForm.value.station_uuid) {
			obs$ = this._scheduleMasterWrapperService.getScheduledStation(customFilter);
		}

		return obs$.pipe(
			map((res: ScheduleAppointmentViewModal[], index) => {
				const timeSlotList = [];

				for (const item of res) {
          if(item.duty_type?.name == DutyTypeEnum.OFF_DUTY) {
            continue;
          }
					const timeRange = item.slot_duration?.name
						? `00:${getNumberFromString(item.slot_duration?.name)}`
						: "00:15";

            let itemStartTime = item.start_time ? formatDateTime(item.start_time, TIME_PAYLOAD_FORMAT) : "00:00";
						const serviceDate = item?.service_date ? formatLocalDate(item?.service_date, DATE_PAYLOAD_FORMAT) : null;
						const currentLocalDate = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);
						const currentLocalTime = getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT);

						if (serviceDate && currentLocalDate && isSame(serviceDate, currentLocalDate)) {
							itemStartTime = roundToNearestSlot(currentLocalTime, timeRange);
						}

					timeSlotList.push(
						...generateTimeSlots(
							itemStartTime,
							item.end_time ? formatDateTime(item.end_time, TIME_PAYLOAD_FORMAT) : "24:00",
							timeRange,
							[],
							item.id,
              item
						)
					);
				}

				if (
					this.patientAppointmentForm.value.appointment_start_time &&
					this.patientAppointmentForm.value.appointment_end_time
				) {
					const timeSlotIdMatchedAppointmentTime = timeSlotList.find(
						element =>
							element.data.start_time === this.patientAppointmentForm.value.appointment_start_time &&
							element.data.end_time === this.patientAppointmentForm.value.appointment_end_time
					);

					if (timeSlotIdMatchedAppointmentTime) this.doctorSlotForm.setValue(timeSlotIdMatchedAppointmentTime.id);
				}

        const sortedTimeSlot = sortBy(timeSlotList, item => item.data.start_time);

        const updatedSlots = sortedTimeSlot.map(row => {
          const curBookedSlot = row.data.metaData.booked_patient.find((item: any) => (item.start_time === row.data.start_time && item.end_time === row.data.end_time));
          row.data.filled_count = row.data?.metaData?.allowed_patients;
          row.data.available_count = curBookedSlot?.count ?? 0;

					row.data.status = "text-primary-default";

					if(row.data.metaData?.allow_over_book && row.data.available_count > row.data.filled_count) {
						row.data.status = "text-yellow-default";
					}

					if(!row.data.metaData?.allow_over_book && row.data.filled_count > 0 && row.data.available_count === row.data.filled_count) {
						row.data.status = "text-warn-default";
					}

          if(row.data.filled_count === row.data.available_count && !row.data?.metaData?.allow_over_book) {
            row.disabled = true;
          }
          return row;
        });

				return updatedSlots;
			})
		);
	};

  protected additionalDateTimeSlotApi = (pageConfig: ICommonFilters, search: string) => {
		const customFilter: ISchedulePlanFilters = {
			is_active: 1,
			date_range: {
				type: "exact",
				date: this.dateTimeFields.at(this.dateIndex).get('date')?.value
					? formatLocalDateTime(this.dateTimeFields.at(this.dateIndex).get('date')?.value, DAYJS_DATE_FORMAT)
					: getCurrentDateTime("DD-MM-YYYY").toString()
			},
			department_uuid: this.patientAppointmentForm.value.department_uuid ?? undefined,
			doctor_uuid: this.patientAppointmentForm.value.doctor_uuid
				? [this.patientAppointmentForm.value.doctor_uuid!]
				: undefined,
			station_uuid: this.patientAppointmentForm.value.station_uuid
				? this.patientAppointmentForm.value.station_uuid
				: undefined
		};

		let obs$: Observable<any> = of([]);

    if(!this.dateTimeFields.at(this.dateIndex).get('date')?.value) return obs$;

		if (this.patientAppointmentForm.value.doctor_uuid) {
			obs$ = this._scheduleMasterWrapperService.getScheduledAppointmentList(customFilter);
		} else if (this.patientAppointmentForm.value.station_uuid) {
			obs$ = this._scheduleMasterWrapperService.getScheduledStation(customFilter);
		}

		return obs$.pipe(
			map((res: ScheduleAppointmentViewModal[], index) => {
				const timeSlotList = [];

				for (const item of res) {
          if(item.duty_type?.name == DutyTypeEnum.OFF_DUTY) {
            continue;
          }
					const timeRange = item.slot_duration?.name
						? `00:${getNumberFromString(item.slot_duration?.name)}`
						: "00:15";

            let itemStartTime = item.start_time ? formatDateTime(item.start_time, TIME_PAYLOAD_FORMAT) : "00:00";
						const serviceDate = item?.service_date ? formatLocalDate(item?.service_date, DATE_PAYLOAD_FORMAT) : null;
						const currentLocalDate = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);
						const currentLocalTime = getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT);

						if (serviceDate && currentLocalDate && isSame(serviceDate, currentLocalDate)) {
							itemStartTime = roundToNearestSlot(currentLocalTime, timeRange);
						}

					timeSlotList.push(
						...generateTimeSlots(
							itemStartTime,
							item.end_time ? formatDateTime(item.end_time, TIME_PAYLOAD_FORMAT) : "24:00",
							timeRange,
							[],
							item.id,
              item
						)
					);
				}

        const sortedTimeSlot = sortBy(timeSlotList, item => item.data.start_time);

        const updatedSlots = sortedTimeSlot.map(row => {
          const curBookedSlot = row.data.metaData.booked_patient.find((item: any) => (item.start_time === row.data.start_time && item.end_time === row.data.end_time));
          row.data.filled_count = row.data?.metaData?.allowed_patients;
          row.data.available_count = curBookedSlot?.count ?? 0;

					row.data.status = "text-primary-default";

					if(row.data.metaData?.allow_over_book && row.data.available_count > row.data.filled_count) {
						row.data.status = "text-yellow-default";
					}

					if(!row.data.metaData?.allow_over_book && row.data.filled_count > 0 && row.data.available_count === row.data.filled_count) {
						row.data.status = "text-warn-default";
					}

          if(row.data.filled_count === row.data.available_count && !row.data?.metaData?.allow_over_book) {
            row.disabled = true;
          }
          return row;
        });

				return updatedSlots;
			})
		);
	};

  private createDateFilterFunction() {
    return (d: Date | null): boolean => {
      if (!d) return true;
      const curDate = formatDate(d);

      if(this.appointmentDate){
        const isDateAvailable = this.curMonthSchedule.findIndex(row => isSame(row.service_date, curDate) && row.duty_type?.name !== DutyTypeEnum.OFF_DUTY && this.checkDate(this.appointmentDate, curDate));
        if(isDateAvailable) this.patientAppointmentForm.controls.appointment_date.setErrors(null);
        return isDateAvailable > -1;
      }

      const isDateAvailable = this.curMonthSchedule.findIndex(row => isSame(row.service_date, curDate) && row.duty_type?.name !== DutyTypeEnum.OFF_DUTY);

      return isDateAvailable > -1;
    };
  }

  private checkDate(appDate: any, curDate : string){
    const appointmentDate = new Date(appDate.split('-').reverse().join('-'));
    const currentDate = new Date(curDate);
    const todayDate = new Date(this.todayDate.split("T")[0]);

    return  currentDate.getTime() >= todayDate.getTime() || currentDate.getTime() == appointmentDate.getTime();
  }

  private createDateClassFunction() {
    return dateClassFormatter(this.curMonthSchedule);
  }

  public monthChanged(event: string | null) {
    if(!event) return;

    const customFilter: ISchedulePlanFilters = {
			is_active: 1,
			date_range: {
				type: "range",
				date_from: event,
				date_to: getLocalEndOfMonthByFormat(event, "DD-MM-YYYY", "DD-MM-YYYY"),
			},
			department_uuid: this.patientAppointmentForm.value.department_uuid ?? undefined,
			doctor_uuid: this.patientAppointmentForm.value.doctor_uuid
				? [this.patientAppointmentForm.value.doctor_uuid!]
				: undefined,
			station_uuid: this.patientAppointmentForm.value.station_uuid
				? this.patientAppointmentForm.value.station_uuid
				: undefined
		};

    let scheduleObs$: Observable<any>;

    if (this.patientAppointmentForm.value.doctor_uuid) {
			scheduleObs$ = this._scheduleMasterWrapperService.getScheduledAppointmentList(customFilter);
		} else if (this.patientAppointmentForm.value.station_uuid) {
			scheduleObs$ = this._scheduleMasterWrapperService.getScheduledStation(customFilter);
		} else {
      return;
    }

    scheduleObs$
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: res => {
          this.curMonthSchedule = res ?? [];
          this._cdr.markForCheck();
          this.filterDate = this.createDateFilterFunction();
          this.dateClass = this.createDateClassFunction();
        }
      });
  }

  async dateTimeFieldsCall(array:any,preOrderData:any) {
    let preOrderedDatas:any;
    preOrderedDatas = {...preOrderData};
    if(this.MultipleDateSlotsLength !== 0 ){
      //
      const duplicatesChecked = this.removeDuplicateDateSlots(array, ['date','start_time', 'end_time']);
      let matchCheck:any = {
        date: this.patientAppointmentForm.value.appointment_date,
        start_time: this.patientAppointmentForm.value.appointment_start_time,
        end_time: this.patientAppointmentForm.value.appointment_end_time
      }
      let updatedDatas:any = this.checkDuplicateInClient(duplicatesChecked,matchCheck)
      this.MultipleDateSlotsLength = updatedDatas.length;

      for (let iteration = 0; iteration < updatedDatas.length; iteration++) {
        this.isMultipleDateSlots = true;
        let loopData:any = {};
        loopData = {... this.patientAppointmentForm.value}
        loopData.appointment_date = updatedDatas[iteration].date;
        loopData.appointment_start_time = updatedDatas[iteration].start_time;
        loopData.appointment_end_time = updatedDatas[iteration].end_time;
        loopData.schedule_doctor_id = updatedDatas[iteration].schedule_doctor_id;
        loopData.schedule_station_id = updatedDatas[iteration].schedule_station_id;

        await this.checkDUplicateAppointmentAsync(loopData,preOrderedDatas);
        if (iteration + 1 === updatedDatas.length) {
          this.MultipleDateSlotsLength = 0;
        }
      }
    }
  }

	public checkDateSlots() {
		let emptyData = this.dateTimeFields.value.some((obj: any) =>
			Object.values(obj).some(value => value === "")
		);
		if (emptyData) {
			this._utilityService.showSnackBarCloseLabel(
				this._translocoService.translate("Please fill all required fields", {}, "registration"),
				"error"
			);
			return
		}
		else {
			return this.checkDUplicateAppointment();
		}
	}

	public removeDuplicateDateSlots(arr: any, keys: any) {
		const valueMap: any = {};

		function createCompositeKey(obj: any, keys: any) {
			return keys.map((key: any) => obj[key]).join('|');
		}

		arr.forEach((obj: any, index: any) => {
			const compositeKey = createCompositeKey(obj, keys);
			if (!valueMap[compositeKey]) {
				valueMap[compositeKey] = [];
			}
			valueMap[compositeKey].push(index);
		});

		const indicesToRemove = [];
		for (const compositeKey in valueMap) {
			if (valueMap[compositeKey].length > 1) {
				indicesToRemove.push(...valueMap[compositeKey].slice(1));
			}
		}

		indicesToRemove.sort((a, b) => b - a);
		indicesToRemove.forEach(index => arr.splice(index, 1));
		return arr;
	}

	public checkDuplicateInClient(arr:any, obj:any){
		const index = arr.findIndex((item:any) => JSON.stringify(item) === JSON.stringify(obj));
		if (index !== -1) {
			arr.splice(index, 1);
		}
		return arr;
	}

	public selectForMultipleAppointments(){
		if (this.MultipleDateSlotsLength > 0) {
			return this.checkDateSlots();
		}
		else{
			return this.checkDUplicateAppointment();
		}
	}

	private _openRescheduleDialog(): Observable<string> {
		return this._matDialog
			.open(RescheduleDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_LG,
				data: {}
			})
			.afterClosed()
			.pipe(filter(Boolean));
	}

	protected checkDUplicateAppointment(): void {
		const {
			doctor_uuid,
			doctor_name,
			station_uuid,
			hospital_uuid,
			hospital_name,
			department_name,
			department_uuid,
			station_name,
			appointment_date,
			appointment_start_time,
			appointment_end_time,
			patient_id
		} = this.patientAppointmentForm.value;

		const appointmentDate: string = formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT);
		const startTime: string = formatTime(appointment_start_time!);
		const endTime: string = formatTime(appointment_end_time!);

    this.rescheduled = (appointmentDate != this.appointmentDate || startTime != this.startTime || endTime != this.endTime);

    of(this.rescheduled).pipe(
        switchMap(rescheduled => {
          this.isCheckingApt = true;
            if (this.isAddMode) {
                return of(true);
            } else if (rescheduled && !this.isRecreate) {
                return this._openRescheduleDialog();
            } else {
                return of(true);
            }
        }),
        switchMap(() => this._sharedWrapperService.getEnumTypeComboFilter({
            enum_type: EnumTypesApiEnum.APPOINTMENT_STATUS
        })),
        map(element =>
            element.filter(
                data =>
                    data.label === AppointmentStatusV2Enum.SCHEDULED ||
                    data.label === AppointmentStatusV2Enum.RESCHEDULED
            )
        ),
        switchMap(enumRes => {
            const filter: IAppointmentManagementFilters = {
                page_no: 1,
                page_size: 9999999,
                appointment_date_range: {
                    type: "range",
                    date_from: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT),
                    date_to: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT)
                },
                sort_as: "desc",
                sort_on: "updated_at",
                appointment_status: enumRes.map(element => element.value as number) ?? [],
                hospital_uuid: hospital_uuid!,
                department_uuid: department_uuid!,
                station_uuid: station_uuid ? station_uuid : undefined,
                doctor_uuid: doctor_uuid ? doctor_uuid : undefined
            };

            return this._appointmentManagementWrapperService.getAppointmentList(filter).pipe(
                map(resDuplicationAppointment =>
                    resDuplicationAppointment.content?.filter(
                        element =>
                            element.patientId === patient_id &&
                            element.appointmentStartTime === startTime &&
                            element.appointmentEndTime === endTime &&
                    this.selectedPatientAppIndex === -1
                    ) ?? []

                ),
                switchMap(resDuplicationAppointment => {
                    if (resDuplicationAppointment.length) {
                        this._openDialogDuplicateAppointment(
                            resDuplicationAppointment[0]?.id!,
                            hospital_name!,
                            department_name!,
                            station_name,
                            doctor_name,
                            appointmentDate,
                            startTime,
                            endTime
                        );

                        const message = this._translocoService.translate("appointment_duplicated_error_message", {}, "opd");
                        this._utilityService.displayErrorSnackbarWithMessage(message);

                        throw message;
                    }
                    return of(true);
                })
            );
        }),
        switchMap(() => {
            const filter: IAppointmentManagementFilters = {
                page_no: 1,
                page_size: 9999999,
                appointment_date_range: {
                    type: "range",
                    date_from: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT),
                    date_to: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT)
                },
                sort_as: "desc",
                sort_on: "updated_at",
                hospital_uuid: hospital_uuid!,
                appointment_status:this.filteredStatuses ?? []
            };

            return this._appointmentManagementWrapperService.getAppointmentList(filter).pipe(
                map(resSameDateAppointment =>
                    resSameDateAppointment.content?.filter(
                        element => element.appointmentStartTime === startTime && element.appointmentEndTime === endTime
                    ) ?? []
                ),
                switchMap(resSameDateAppointment => {
                    if (resSameDateAppointment.length) {
                        return this._openDialogSameDateAppointment(resSameDateAppointment, appointmentDate);
                    } else {
                        return of(true);
                    }
                })
            );
        }),
        finalize(() => {
            this.isCheckingApt = false;
        }),
        catchError(err => {
            let errorMsg = typeof err === "string" ? err : err?.error?.data;
            this._utilityService.displayErrorSnackbarWithMessage(errorMsg);
            throw err;
        })
    ).subscribe({
        next: () => {
            this.submitForm();
        }
    });
}

	async checkDUplicateAppointmentAsync(multipleData: any,preOrderData:any) {
		return new Promise<void>((resolve) => {
			setTimeout(() => {
				const {
					doctor_uuid,
					doctor_name,
					station_uuid,
					hospital_uuid,
					hospital_name,
					department_name,
					department_uuid,
					station_name,
					appointment_date,
					appointment_start_time,
					appointment_end_time,
					patient_id
				} = multipleData;

				const appointmentDate: string = formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT);
				const startTime: string = formatTime(appointment_start_time!);
				const endTime: string = formatTime(appointment_end_time!);

				if (appointmentDate != this.appointmentDate || startTime != this.startTime || endTime != this.endTime) {
					this.rescheduled = true;
				} else {
					this.rescheduled = false;
				}

				of(true)
					.pipe(
						switchMap(() => {
							this.isCheckingApt = true;

							return this._sharedWrapperService
								.getEnumTypeComboFilter({
									enum_type: EnumTypesApiEnum.APPOINTMENT_STATUS
								})
								.pipe(
									map(element =>
										element.filter(
											data =>
												data.label === AppointmentStatusV2Enum.SCHEDULED ||
												data.label === AppointmentStatusV2Enum.RESCHEDULED
										)
									),
									map(enumRes => {
										return {
											enumRes
										};
									})
								);
						}),
						switchMap(res => {
							const filter: IAppointmentManagementFilters = {
								page_no: 1,
								page_size: 9999999,
								appointment_date_range: {
									type: "range",
									date_from: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT),
									date_to: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT)
								},
								sort_as: "desc",
								sort_on: "updated_at",
								appointment_status: res.enumRes.map(element => element.value as number) ?? [],
								hospital_uuid: hospital_uuid!,
								department_uuid: department_uuid!,
								station_uuid: station_uuid ? station_uuid : undefined,
								doctor_uuid: doctor_uuid ? doctor_uuid : undefined
							};

							return this._appointmentManagementWrapperService.getAppointmentList(filter).pipe(
								map(
									resDuplicationAppointment =>
										resDuplicationAppointment.content?.filter(
											element =>
												element.patientId === patient_id &&
												element.appointmentStartTime === startTime &&
												element.appointmentEndTime === endTime
										) ?? []
								),
								map(resDuplicationAppointment => {
									if (resDuplicationAppointment?.length) {
										this._openDialogDuplicateAppointment(
											resDuplicationAppointment.at(0)?.id!,
											hospital_name!,
											department_name!,
											station_name,
											doctor_name,
											appointmentDate,
											startTime,
											endTime
										);

										const message = this._translocoService.translate("appointment_duplicated_error_message", {}, "opd");
										this._utilityService.displayErrorSnackbarWithMessage(message);

										throw message;
									}

									return of(true);
								}),
								switchMap(() => {
									const filter: IAppointmentManagementFilters = {
										page_no: 1,
										page_size: 9999999,
										appointment_date_range: {
											type: "range",
											date_from: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT),
											date_to: formatLocalDateTime(appointment_date!, DAYJS_DATE_FORMAT)
										},
										sort_as: "desc",
										sort_on: "updated_at",
										hospital_uuid: hospital_uuid!,
										appointment_status: res.enumRes.map(element => element.value as number) ?? []
									};

									return this._appointmentManagementWrapperService.getAppointmentList(filter);
								}),
								map(
									resSameDateAppointment =>
										resSameDateAppointment.content?.filter(
											element => element.appointmentStartTime === startTime && element.appointmentEndTime === endTime
										) ?? []
								),
								switchMap(resSameDateAppointment => {
									if (resSameDateAppointment.length) {
										return this._openDialogSameDateAppointment(resSameDateAppointment, appointmentDate);
									} else {
										return of(true);
									}


								}),
								finalize(() => {
									this.isCheckingApt = false;
								}),
								this.pickFirstOrUntil()
							);
						}),
						catchError(err => {
							let errorMsg = typeof err === "string" ? err : err?.error?.data;
							this._utilityService.displayErrorSnackbarWithMessage(errorMsg);
							throw err;
						})
					)
					.subscribe({
						next: res => {
							this.submitFormMultiple(multipleData,preOrderData);
						}
					});
				resolve();
			}, 1000);
		});
	}

	private _openDialogDuplicateAppointment(
		appointmentId: number,
		hospitalName: string,
		departmentName: string,
		stationName: string | null | undefined,
		doctorName: string | null | undefined,
		startDate: string,
		startTime: string,
		endTime: string
	): void {
		this._matDialog
			.open(CheckDuplicateAppointmentDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					appointmentId,
					hospitalName,
					departmentName,
					stationName,
					doctorName,
					startDate,
					startTime,
					endTime
				} as ICheckDuplicateAppointmentDialogInput
			})
			.afterClosed()
			.subscribe();
	}

	private _openDialogSameDateAppointment(
		appointmentList: Array<AppointmentManagementViewModel>,
		appointmentDate: string
	): Observable<boolean> {
		return this._matDialog
			.open(CheckSameDateAppointmentDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					appointmentDate,
					appointmentList
				} as ICheckSameDateAppointmentDialogInput
			})
			.afterClosed()
			.pipe(filter(Boolean));
	}

}

