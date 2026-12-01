import { EMPTY, filter } from 'rxjs';
import { getNumberFromString, removeDuplicate } from '@shared/functions/utility.functions';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { FacilityResourceTypesEnum } from '@shared/enums/facility-resource-types.enum';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { NurseStationTypeEnum } from '@shared/enums/nurse-station-type.enum';
import { ScheduleServiceDayEnum, SlotDurationEnum } from '@shared/enums/schedule-master.enum';
import { TranslationLanguageEnum } from '@shared/enums/translation-language.enum';
import { formatDate, formatLocalDate, getCurrentDateTime, getCurrentLocalDateTime, getCurrentLocalTime, getDifferenceBetweenTwoDateTime, getMinMaxDates, getWeekdayFromDate, isEmptyObj, parseDate, translateFullName } from '@shared/functions';
import { ScheduleMasterScheduleForm, SchedulePlanForm, SchedulePlanFormModel, TimeRequestForm, TimeRequestFormModel, startTimeNotEqualToEndTimeValidator } from '@shared/models/forms/schedule-master-schedule.form';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { ScheduleMasterSchedulePayload } from '@shared/models/payload/schedule-master-schedule.payload';
import { CompanyViewModel } from '@shared/models/view/company.view';
import { ScheduleAppointmentViewModal } from '@shared/models/view/schedule-appointment.view';
import { ScheduleMasterScheduleViewModel, SchedulePlanDetailsViewModel } from '@shared/models/view/schedule-master-schedule.view';
import { StaffBasicInfoViewModel } from '@shared/models/view/staff.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { HospitalWrapperService } from '@shared/services/local-services/wrapper/hospital-wrapper.service';
import { OpdWrapperService } from '@shared/services/local-services/wrapper/opd-wrapper.service';
import { ScheduleMasterWrapperService } from '@shared/services/local-services/wrapper/schedule-master-wrapper.service';
import { ButtonComponent } from '@ui/button/button.component';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputRadioComponent } from '@ui/controls/input-radio/input-radio.component';
import { IRadio } from '@ui/controls/input-radio/input-radio.interfaces';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { InputTimeComponent } from '@ui/controls/input-time/input-time.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { IconComponent } from '@ui/icon/icon.component';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import moment, { Moment } from 'moment';
import { finalize, forkJoin, of } from 'rxjs';
import { MatCalendarCellCssClasses } from '@angular/material/datepicker';
import { NurseStationViewModel } from '@shared/models/view/nurse-station.view';
import { HospitalHttpService } from '@shared/services/local-services/http/hospital-http.service';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { IDepartment } from '@shared/models/interfaces/http/IDepartment';
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from '@shared/constants/date-time';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { MatDialog } from "@angular/material/dialog";
import { DIALOG_WIDTH, DIALOG_WIDTH_XL } from '@shared/constants/utility';
import { DeleteDialogWrapperComponent } from '@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component';
import { FormService } from '@shared/services/global-services/base/form.service';
import { HospitalRoomHttpService } from "@shared/services/local-services/http/hospital-room-http.service";
import { HospitalRoomWrapperService } from '@shared/services/local-services/wrapper/hospital-room-wrapper.service';

@Component({
  standalone: true,
  selector: 'app-create-schedule',
  templateUrl: './create-schedule.component.html',
  styleUrls: ['./create-schedule.component.scss'],
  providers: [
    { provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" },
    HospitalHttpService,
    HospitalWrapperService,
		HospitalRoomHttpService,
		HospitalRoomWrapperService
  ],
  imports: [
    CommonModule,
    DrawerComponent,
    ChipSetComponent,
    InputSlideToggleComponent,
    InputRadioComponent,
    InputTimeComponent,
    InputDateComponent,
    ButtonComponent,
    IconComponent,
    InputTextComponent,
    SelectComponent,
    CardInnerComponent,
    InputTextareaComponent,
    TranslocoModule,
    ChipSetComponent,
    TextInfoComponent
  ]
})
export class CreateScheduleComponent extends BaseComponent implements OnInit {
  @ViewChild("drawerCreateSchedule") drawerCreateSchComponent: DrawerComponent;
  @ViewChild("hospital") hospital: SelectComponent;
  @ViewChild("department") department: SelectComponent;
  @ViewChild("nurseStation") nurseStation: SelectComponent;
  @ViewChild('serviceDatesContainer') private _myScrollContainer: ElementRef;

  @Output() onPlanAdd = new EventEmitter<void>();

  public isEdit: boolean;
  public isStation: boolean = false;
  public isMasterDataForEdit: boolean = false;
  public schedulePlanDetail: ScheduleAppointmentViewModal | ScheduleMasterScheduleViewModel;
  public staffUlId: string;
  public createScheduleForm: FormGroup<ScheduleMasterScheduleForm>;
  public isEnumDataLoading: boolean = false;
  public facilityResourceType: number;
  public stationType: number;
  public organizationId: string;
  public hospitalClinicOptions: Array<AutoCompleteOption<any>>;
  public departmentOptions: Array<AutoCompleteOption<IDepartment>> = [];
  public visitTypeOptions: Array<AutoCompleteOption<any>>;
  public slotDurationOptions: Array<AutoCompleteOption<any>>;
  public selectedSlotDuration: number | null;
  public frequencyTypeOptions: Array<AutoCompleteOption<any>>;
  public companyDetails: CompanyViewModel;
  public staffDetails: StaffBasicInfoViewModel = {} as StaffBasicInfoViewModel;
  public stationDetails: NurseStationViewModel = {} as NurseStationViewModel;
	public frequencyTypeRadioData: IRadio[] = [];
  public departmentReset: boolean = false;
  public stationReset: boolean = false;
  public roomReset: boolean = false;
  public roomApiReload: boolean = false;
  public weekListBtn = ["Week1", "Week2", "Week3", "Week4", "Week5"];
  public serviceDayOptions: Array<AutoCompleteOption<any>> = [
    { id: ScheduleServiceDayEnum.MONDAY, value: ScheduleServiceDayEnum.MONDAY },
    { id: ScheduleServiceDayEnum.TUESDAY, value: ScheduleServiceDayEnum.TUESDAY },
    { id: ScheduleServiceDayEnum.WEDNESDAY, value: ScheduleServiceDayEnum.WEDNESDAY },
    { id: ScheduleServiceDayEnum.THURSDAY, value: ScheduleServiceDayEnum.THURSDAY },
    { id: ScheduleServiceDayEnum.FRIDAY, value: ScheduleServiceDayEnum.FRIDAY },
    { id: ScheduleServiceDayEnum.SATURDAY, value: ScheduleServiceDayEnum.SATURDAY },
    { id: ScheduleServiceDayEnum.SUNDAY, value: ScheduleServiceDayEnum.SUNDAY },
  ] as any;
  public todayDate = getCurrentDateTime();
  public isSubmitting = false;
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

	public currentTime:any;
	private initialScheduleFormValue: Partial<FormGroup<ScheduleMasterScheduleForm>["value"]>;
  constructor(
    public fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private translocoService: TranslocoService,
    private sharedWrapperService: SharedWrapperService,
    private scheduleMasterWrapperService: ScheduleMasterWrapperService,
    private opdWrapperService: OpdWrapperService,
    private hospitalWrapperService: HospitalWrapperService,
    private masterDataService: MasterDataService,
    private utilityService: UtilityService,
		private _matDialog: MatDialog,
		private _formService: FormService,
		private _hospitalRoomWrapperService: HospitalRoomWrapperService,
  ) {
    super();
  }


  ngOnInit(): void {
    this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
      this.staffUlId = params['staffUlId'];
    });
    this.getFacilityStationTypeEnum();
    this.getAppointmentEnum();
    this.initComponent();
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this._myScrollContainer?.nativeElement) {
        this._myScrollContainer.nativeElement.scrollTo({
          top: this._myScrollContainer.nativeElement.scrollHeight,
          behavior: 'smooth'
        });
      }
    }, 0);
  }

  public initComponent() {
    this.createScheduleForm = this.fb.group<ScheduleMasterScheduleForm>(new ScheduleMasterScheduleForm());

    if(!this.isEdit){
      this.addSchedulePlanFormGroup();
      this.onFrequencyRepeatChanged();

			if(this.isStation) {
				this.createScheduleForm.controls.allow_over_book.setValue(true);
				this.selectedSlotDuration = 60;
			}
    } else{
      if(!this.isMasterDataForEdit) {
        const scheduleData = this.schedulePlanDetail as ScheduleAppointmentViewModal;
        this.createScheduleForm.patchValue({
          "id": scheduleData.schedule_master_obj.id,
          "scheduler_name": scheduleData.schedule_name,
          "hospital_uuid": scheduleData.hospital_uuid,
          "hospital_name": scheduleData.hospital_name,
          "department_uuid": scheduleData.department_uuid,
          "department_name": scheduleData.department_name,
          "station_uuid": scheduleData.station_uuid,
          "station_name": scheduleData.station_name,
          "plan_type": scheduleData.schedule_master_obj?.plan_type?.id,
          "frequency_repeats": scheduleData.schedule_master_obj.frequency_repeats ? true : false,
          "frequency_type": scheduleData.schedule_master_obj?.frequency_type?.id,
          "slot_duration": scheduleData.slot_duration.id,
          "allow_over_book": scheduleData.allow_over_book ? true : false,
          "allowed_patients": scheduleData.allowed_patients,
          "schedule_start_date": scheduleData.schedule_master_obj.schedule_start_date,
          "schedule_end_date": scheduleData.schedule_master_obj.schedule_end_date,
          "note": scheduleData.note,
          "schedule_weeks": scheduleData.schedule_weeks,
					"room_uuid": scheduleData.room_uuid
        });

        if(!this.isStation) {
          this.createScheduleForm.patchValue({
            "doctor_name": scheduleData?.staff_name,
            "doctor_uuid": scheduleData?.staff_uuid,
          });
        }

        this.todayDate =getCurrentDateTime();;
      } else {
        const scheduleData = this.schedulePlanDetail as ScheduleMasterScheduleViewModel;
        this.createScheduleForm.patchValue({
          "id": scheduleData.id,
          "scheduler_name": scheduleData.scheduler_name,
          "hospital_uuid": scheduleData.hospital_uuid,
          "hospital_name": scheduleData.hospital_name,
          "department_uuid": scheduleData.department_uuid,
          "department_name": scheduleData.department_name,
          "station_uuid": scheduleData.station_uuid,
          "station_name": scheduleData.station_name,
          "plan_type": scheduleData.plan_type?.id,
          "frequency_repeats": scheduleData.frequency_repeats ? true : false,
          "frequency_type": scheduleData.frequency_type?.id,
          "slot_duration": scheduleData?.scheduler_plan_details?.[0]?.slot_duration?.id,
          "allow_over_book": scheduleData?.scheduler_plan_details?.[0]?.allow_over_book ? true : false,
          "allowed_patients": scheduleData?.scheduler_plan_details?.[0]?.allowed_patients,
          "schedule_start_date": scheduleData.formatted_start_date,
          "schedule_end_date": scheduleData.formatted_end_date,
          "note": scheduleData?.scheduler_plan_details?.[0]?.note,
          "schedule_weeks": scheduleData.schedule_weeks,
					"room_uuid": scheduleData.room_uuid
        });

        if(!this.isStation) {
          this.createScheduleForm.patchValue({
            "doctor_name": scheduleData?.doctor_name,
            "doctor_uuid": scheduleData?.doctor_uuid,
          });
        }

        this.todayDate = getCurrentDateTime();
      }

			this.roomApiReload = !this.roomApiReload;
			this.overBookToggle();

      if(this.isStation) {
        this.createScheduleForm.controls.doctor_uuid.clearValidators();
        this.createScheduleForm.controls.doctor_uuid.setErrors(null);
        this.createScheduleForm.controls.doctor_name.clearValidators();
        this.createScheduleForm.controls.doctor_name.setErrors(null);
        this.createScheduleForm.updateValueAndValidity();
      }

      this.createScheduleForm.controls.scheduler_plan_details.clear();

      this.schedulePlanDetail.schedule_master_payload?.service_dates?.forEach(row => {
        const schedulePlanFormGroup = this.fb.group<SchedulePlanForm>(new SchedulePlanForm());
        const timeRequestFormArray = this.fb.array<FormGroup<TimeRequestForm>>([]);

        row.time_request?.forEach(time => {
          const timeRequestFormGroup = this.fb.group<TimeRequestForm>(new TimeRequestForm());

          timeRequestFormGroup.patchValue({
            start_time: time.start_time,
            end_time: time.end_time,
          });
          if(row.service_date === getCurrentLocalDateTime('DD-MM-YYYY')) this.currentTime = time.start_time;

          timeRequestFormArray.push(timeRequestFormGroup);
        });

        schedulePlanFormGroup.controls.service_day.patchValue(row.service_day);
        schedulePlanFormGroup.controls.service_date.patchValue(parseDate(row.service_date, "DD-MM-YYYY", "YYYY-MM-DD"));
        schedulePlanFormGroup.controls.time_request = timeRequestFormArray;

				if(row.time_request.length === 1 && row.time_request[0].start_time === "00:00" && row.time_request[0].end_time === "23:59") {
					schedulePlanFormGroup.controls.is_full_day.setValue(true);
				}

        this.createScheduleForm.controls.scheduler_plan_details.push(schedulePlanFormGroup);
      });

			// Frequency (Repeats), Service Days, Start Date or End Date - for history log validation
			const formValue = this.createScheduleForm.getRawValue();
			this.initialScheduleFormValue = {
				frequency_repeats: formValue.frequency_repeats,
				frequency_type: formValue.frequency_type,
				scheduler_plan_details: formValue.scheduler_plan_details,
				schedule_start_date: formValue.schedule_start_date,
				schedule_end_date: formValue.schedule_end_date
			};
    }
  }

  public toggleDrawer() {
    this.selectedSlotDuration = null;
    this.drawerCreateSchComponent.toggle();
  }

  public onCreateDrawerClose(){
    this.selectedSlotDuration = null;
    if(this.isEdit) this.isEdit = false;
  }

  public setDepartmentList(hospitalId: string | null) {
    this.departmentOptions = [];
    if(this.staffDetails.staffPostions.length && hospitalId) {
      const hospitalValue = this.staffDetails.staffPostions.find(row => row.institutionId === hospitalId);

      if(hospitalValue) {
        this.departmentOptions = hospitalValue?.departments.map(dept => ({id: dept.idUlid, value: dept.title, data: dept }));
      }
    }
  }

  public configureFormValues() {
    if(!this.isStation) {
      this.createScheduleForm.controls.doctor_uuid.setValue(this.staffDetails.idUlid);
      this.createScheduleForm.controls.doctor_name.setValue(translateFullName(this.staffDetails, TranslationLanguageEnum.ENGLISH));
      this.hospitalClinicOptions = [];
      if (this.staffDetails.staffPostions.length) {
        this.staffDetails.staffPostions.map(_x => {
          this.hospitalClinicOptions.push(
            {
              id: _x.institutionId,
              value: _x.institutionName,
              data: _x.institutionId
            }
          )
        })

        this.createScheduleForm.controls.hospital_uuid.setValue(this.staffDetails.staffPostions[0].institutionId);
        this.createScheduleForm.controls.hospital_name.setValue(this.staffDetails.staffPostions[0].institutionName);

        this.setDepartmentList(this.staffDetails.staffPostions[0].institutionId);
      }
      setTimeout(() => {
        this.department.loadDataFromServer();
        this.nurseStation.loadDataFromServer();
      }, 1000);
    } else {
      this.createScheduleForm.controls.doctor_uuid.clearValidators();
      this.createScheduleForm.controls.doctor_uuid.setErrors(null);
      this.createScheduleForm.controls.doctor_name.clearValidators();
      this.createScheduleForm.controls.doctor_name.setErrors(null);
      this.createScheduleForm.controls.hospital_uuid.setValue(this.stationDetails.institutionId);
      this.createScheduleForm.controls.hospital_name.setValue(this.stationDetails.institutionLabel);
      this.createScheduleForm.controls.department_uuid.setValue(this.stationDetails.departmentId);
      this.createScheduleForm.controls.department_name.setValue(this.stationDetails.departmentLabel);
      this.createScheduleForm.controls.station_uuid.setValue(this.stationDetails.idUlid);
      this.createScheduleForm.controls.station_name.setValue(this.stationDetails.nurseStationName);

      this.departmentReset = !this.departmentReset;
      this.stationReset = !this.stationReset;
			this.roomReset = !this.roomReset;
      this.createScheduleForm.updateValueAndValidity();
    }
  }

  private getAppointmentEnum() {
    forkJoin([
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.VISIT_TYPE }),
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.SLOT_DURATION }),
      this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.FREQUENCY_TYPE }),
    ])
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: ([visitType, slotDuration, frequencyType]) => {
          this.visitTypeOptions = visitType ?? [];
          this.slotDurationOptions = slotDuration ?? [];
          this.frequencyTypeOptions = frequencyType ?? [];
          this.frequencyTypeOptions.forEach((each) => {
            this.frequencyTypeRadioData.push(
              {
                value: each.id,
                description: each.value.toString()
              }
            )
          });

					if(this.isStation && !this.isEdit) {
						const slotDuration = this.slotDurationOptions.find(row => row.value === SlotDurationEnum.MIN_60);

						this.createScheduleForm.controls.slot_duration.setValue(slotDuration?.id);
						this.createScheduleForm.controls.allowed_patients.removeValidators(Validators.required);
						this.createScheduleForm.controls.allowed_patients.updateValueAndValidity();

						this.selectedSlotDuration = getNumberFromString(slotDuration?.value as string);
					}

        },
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
    pageConfig.q.filters = {
      status: true
    }
    return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
  };

  public departmentListApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.selectedIdOnTop = [];
    if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
      pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
    }
    pageConfig.q.filters = { parentMsoIdUlid: this.createScheduleForm.controls.hospital_uuid.value };
    if (!this.createScheduleForm.controls.hospital_uuid.value) return of([]);
    return this.opdWrapperService.getDepartmentForAutoComplete(pageConfig);
  };

  public nurseStationListApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.selectedIdOnTop = [];
    if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
      pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
    }
    pageConfig.q.filters = {
      departmentIdUlids: [this.createScheduleForm.controls.department_uuid.value ?? ""],
      facilityResourceType: this.facilityResourceType,
      stationType: this.stationType,
      status: true
    };
    if (!this.createScheduleForm.controls.department_uuid.value) return of([]);
    return this.opdWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
  };

	public hospitalRoomListApi = (pageConfig: ICommonFilters, search: string) => {
		if (!this.createScheduleForm.controls.department_uuid.value) return EMPTY;
    // pageConfig.q.selectedIdOnTop = [];
    pageConfig.q.filters = {
			...pageConfig.q.filters,
			msoIdUlid: this.createScheduleForm.controls.hospital_uuid.value,
			deptIdUlid: this.createScheduleForm.controls.department_uuid.value,
			status: true
		};
		return this._hospitalRoomWrapperService.getAllHospitalRoomsForAutoComplete(pageConfig);
  };

  public hospitalSelectionChanges(data: any) {
    this.createScheduleForm.controls.hospital_name.setValue(data?.value);
    this.createScheduleForm.controls.department_uuid.reset();
    this.createScheduleForm.controls.department_name.reset();
    this.createScheduleForm.controls.station_uuid.reset();
    this.createScheduleForm.controls.station_name.reset();
    this.departmentReset = !this.departmentReset;
    this.stationReset = !this.stationReset;
    this.roomReset = !this.roomReset;
    this.setDepartmentList(data?.id);
  }

  public departmentSelectionChanges(data: any) {
    this.createScheduleForm.controls.department_name.setValue(data?.value);
    this.createScheduleForm.controls.station_uuid.reset();
    this.createScheduleForm.controls.station_name.reset();
    this.stationReset = !this.stationReset;
    this.roomReset = !this.roomReset;
    this.nurseStation.loadDataFromServer();
  }

  public nurseStationSelectionChanges(data: any) {
    this.createScheduleForm.controls.station_name.setValue(data?.value);
  }

  public setNurseStationInitialValue(data: any) {
		this.createScheduleForm.controls.station_name.setValue(data.value);
	}

  public get selectedFrequencyType(): AutoCompleteOption<any> | any {
    return this.frequencyTypeOptions?.find((_x) => _x.id === this.createScheduleForm.controls.frequency_type.value);
  }

  public onFrequencyRepeatChanged() {
    this.createScheduleForm.controls.scheduler_plan_details.clear();
    this.addSchedulePlanFormGroup();

    if (!this.createScheduleForm.controls.frequency_repeats.value) {
      this.createScheduleForm.controls.frequency_type.clearValidators();
      this.createScheduleForm.controls.frequency_type.setValue(null);
      this.createScheduleForm.controls.schedule_weeks.setValue([]);
      this.createScheduleForm.controls.schedule_start_date.clearValidators();
      this.createScheduleForm.controls.schedule_end_date.clearValidators();
    } else {
      this.createScheduleForm.controls.frequency_type.setValue(this.frequencyTypeOptions[0].id);
      this.createScheduleForm.controls.frequency_type.setValidators([Validators.required]);
      this.createScheduleForm.controls.schedule_start_date.setValidators([Validators.required]);
      this.createScheduleForm.controls.schedule_start_date.updateValueAndValidity();
      this.createScheduleForm.controls.schedule_end_date.setValidators([Validators.required]);
      this.createScheduleForm.controls.schedule_end_date.updateValueAndValidity();
    }
    this.createScheduleForm.updateValueAndValidity();

    this.setServieDayValidators();
  }

  public setServieDayValidators() {
    this.schedulePlanFormArray.controls.forEach((each) => {
      if (!this.createScheduleForm.controls.frequency_repeats.value) {
        each.controls.service_date.setValidators([Validators.required]);
        each.controls.service_day.reset();
        each.controls.service_day.clearValidators();
      } else {
        each.controls.service_day.setValidators([Validators.required]);
        each.controls.service_date.reset();
        each.controls.service_date.clearValidators();
      }
      each.updateValueAndValidity();
    });
    this.currentTime = "00:00";

  }

  public selectScheduleWeeks(value: number) {
    const selectedValues = this.createScheduleForm.controls.schedule_weeks.value ?? [];
    if (selectedValues.indexOf(value) > -1) {
      this.createScheduleForm.controls.schedule_weeks.setValue(selectedValues.filter((_x: any) => _x != value));
    } else {
      this.createScheduleForm.controls.schedule_weeks.setValue([...selectedValues, value]);
    }
  }

  public get scheduleWeeksValues(): Array<any> {
    return this.createScheduleForm.controls.schedule_weeks.value ?? [];
  }

  public get schedulePlanFormArray(): FormArray<FormGroup<SchedulePlanForm>> {
    return this.createScheduleForm.get("scheduler_plan_details") as FormArray<FormGroup<SchedulePlanForm>>;
  }

  public addSchedulePlanFormGroup(value: SchedulePlanDetailsViewModel = {} as any) {
    const schedulePlanFormGroup = this.fb.group<SchedulePlanForm>(new SchedulePlanForm());

    if (!this.createScheduleForm.controls.frequency_repeats.value) {
      schedulePlanFormGroup.controls.service_date.setValidators([Validators.required]);
      schedulePlanFormGroup.controls.service_day.reset();
      schedulePlanFormGroup.controls.service_day.clearValidators();
    } else {
      schedulePlanFormGroup.controls.service_day.setValidators([Validators.required]);
      schedulePlanFormGroup.controls.service_date.reset();
      schedulePlanFormGroup.controls.service_date.clearValidators();
    }

    if(!isEmptyObj(value)) {
      const timeRequestFormArray = this.fb.array<FormGroup<TimeRequestForm>>([]);
      const timeRequestFormGroup = this.fb.group<TimeRequestForm>(new TimeRequestForm());

      const schedulePlanMappedData = SchedulePlanFormModel.mapFromViewModel(value);
      const timeReqMappedData: any = TimeRequestFormModel.mapFromViewModel(value);
      /* TODO -- Need to write logic if service day already exists time request should be patch on same schedule plan */

      timeRequestFormGroup.patchValue(timeReqMappedData);
      timeRequestFormArray.push(timeRequestFormGroup);

      schedulePlanFormGroup.controls.service_day.patchValue(schedulePlanMappedData.service_day);
      schedulePlanFormGroup.controls.service_date.patchValue(schedulePlanMappedData.service_date);
      schedulePlanFormGroup.controls.time_request = timeRequestFormArray;
    } else {
      const timeRequestFormGroup = this.fb.group<TimeRequestForm>(new TimeRequestForm(), {
        validators: [startTimeNotEqualToEndTimeValidator()]
      });

      schedulePlanFormGroup.controls.time_request.push(timeRequestFormGroup);
    }

    this.schedulePlanFormArray.push(schedulePlanFormGroup);
    this.currentTime = "00:00";

    this.scrollToBottom();
  }

  public getschedulePlanFormGroupByIndex(index: number): FormGroup<SchedulePlanForm> {
    return this.schedulePlanFormArray?.at(index) as FormGroup<SchedulePlanForm>;
  }

  public getschedulePlanFormControlByIndex(index: number, controlName: string): FormControl {
    return this.schedulePlanFormArray?.at(index)?.get?.(controlName) as FormControl;
  }

  public addTimeOnServiceDay(index:number) {
    const timeRequestFormGroup = this.fb.group<TimeRequestForm>(new TimeRequestForm(), {
      validators: [startTimeNotEqualToEndTimeValidator()]
    });
    this.getschedulePlanFormGroupByIndex(index).controls.time_request.push(timeRequestFormGroup);
    this.schedulePlanFormArray.controls.forEach(element => {
      this.checkCurrentDateorNot(formatLocalDate(element.value.service_date as string, "DD-MM-YYYY"));
    });
  }

  public setSelectedSlot(event: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
    const selectedData = event as AutoCompleteOption<any>;
    if(!selectedData) {
      this.selectedSlotDuration = null;
    }

    this.selectedSlotDuration = getNumberFromString(selectedData.value as string);
  }

  public checkSlotOverlap(index: number) {
    this.findOverlappingSlots(this.getschedulePlanFormGroupByIndex(index).controls.time_request.getRawValue(), index);
  }

  // Function to check if two time slots overlap
  private doSlotsOverlap(slot1: { start_time: string | null; end_time: string | null }, slot2: { start_time: string | null; end_time: string | null }) {
    const format = 'HH:mm';

    const start1 = moment(slot1.start_time, format);
    const end1 = moment(slot1.end_time, format);
    const start2 = moment(slot2.start_time, format);
    const end2 = moment(slot2.end_time, format);

    return start1.isBefore(end2) && end1.isAfter(start2);
  }

  // Function to find overlapping schedules and return their indexes
  private findOverlappingSlots(slots: Array<{ start_time: string | null; end_time: string | null }>, index: number) {
    if(!slots?.length) return;

    if(slots.length === 1) {
      const curFG = this.getschedulePlanFormGroupByIndex(index).controls.time_request.at(0);
      curFG.setErrors(null);
    }

    for (let i = 0; i < slots.length; i++) {
      const curFG = this.getschedulePlanFormGroupByIndex(index).controls.time_request.at(i);

      let isMinSlotError: boolean = false;

      if(this.selectedSlotDuration && curFG.controls.start_time.value && curFG.controls.end_time.value && !this.getschedulePlanFormGroupByIndex(index).controls.is_full_day.value) {
        const startTime = moment(curFG.controls.start_time.value, 'HH:mm').format();
        const endTime = moment(curFG.controls.end_time.value, 'HH:mm').format();

        const slotDifference = getDifferenceBetweenTwoDateTime(startTime, endTime, "m");

        if(slotDifference < this.selectedSlotDuration || slotDifference % this.selectedSlotDuration !== 0) {
          isMinSlotError = true;
        }
      }

      if(slots.length === 1 && isMinSlotError) {
        curFG.setErrors({ "minSlotNotMet": true });
      }

      for (let j = i + 1; j < slots.length; j++) {
        if (this.doSlotsOverlap(slots[i], slots[j])) {
          if (curFG.controls.overlapping_index.value) {
            const newArr = removeDuplicate([j + 1, ...curFG.controls.overlapping_index.value]);
            curFG.controls.overlapping_index.patchValue(newArr);
          } else {
            curFG.controls.overlapping_index.patchValue([j + 1])
          }

          if(isMinSlotError) {
            curFG.setErrors({ "overlappingSlot": true, "minSlotNotMet": true });
          } else {
            curFG.setErrors({ "overlappingSlot": true });
          }
        } else {
          if(isMinSlotError) {
            curFG.setErrors({ "minSlotNotMet": true });
          } else {
            curFG.setErrors(null);
          }
        }
      }
    }
  }

  public disableOtherSelectedDays(index: number) {
    const otherServiceDates: string[] = [];

    this.createScheduleForm.controls.scheduler_plan_details.controls.forEach((rowControl, rowIndex) => {
      if(index != rowIndex && rowControl.controls.service_date?.value) otherServiceDates.push(formatDate(rowControl.controls.service_date.value));
    });

    return (date: Date): MatCalendarCellCssClasses => {
      return otherServiceDates.includes(formatDate(date)) ? "is-disabled" : "";
    };
  }

  public getOtherSelectedDays(index: number) {
    const otherServiceDays: string[] = [];

    this.createScheduleForm.controls.scheduler_plan_details.controls.forEach((rowControl, rowIndex) => {
      if(index != rowIndex && rowControl.controls.service_day?.value) otherServiceDays.push(formatDate(rowControl.controls.service_day.value));
    });

    return otherServiceDays;
  }

  public removeTimeOnServiceDay(planIndex: number, timeIndex: number) {
    this.getschedulePlanFormGroupByIndex(planIndex).controls.time_request.removeAt(timeIndex);
  }

  public removeServiceDay(index: number) {
    this.schedulePlanFormArray.removeAt(index);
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

  public setWeekDay(date: Moment, index: number) {
    this.schedulePlanFormArray.at(index).controls.service_day.setValue(formatDate(date.toDate(), "dddd"));
    this.schedulePlanFormArray.controls.forEach(element => {
      this.checkCurrentDateorNot(formatLocalDate(element.value.service_date as string, "DD-MM-YYYY"));
    });
  }

  public checkCurrentDateorNot(checkDate:any){
    if (checkDate === getCurrentLocalDateTime('DD-MM-YYYY')) {
      this.currentTime = getCurrentLocalTime('HH:mm')
    }
    else {
      this.currentTime = "00:00";
    }
  }

  get getCurrentTime() {
    return this.currentTime;
  }

  public submitCreateSchedule() {
		if(this.isStation) {
			const slotDuration = this.slotDurationOptions.find(row => row.value === SlotDurationEnum.MIN_60);

			this.createScheduleForm.controls.slot_duration.setValue(slotDuration?.id);
			this.createScheduleForm.controls.allowed_patients.removeValidators(Validators.required);
			this.createScheduleForm.controls.allowed_patients.updateValueAndValidity();

			this.selectedSlotDuration = getNumberFromString(slotDuration?.value as string);
		}

    if(this.createScheduleForm.controls.slot_duration.value) {
      this.createScheduleForm.controls.scheduler_plan_details.controls.forEach((rowControl, index) => {
        this.checkSlotOverlap(index);
      });

      this.createScheduleForm.updateValueAndValidity();
    }

    this.createScheduleForm.markAllAsTouched();

    if (this.createScheduleForm.invalid) {
      this.utilityService.scrollToError();
      return;
    }

    this.isSubmitting = true;
    const payload = ScheduleMasterSchedulePayload.mapFromFormModel(
      this.createScheduleForm.getRawValue() as any
    );

    if(this.isEdit && this.schedulePlanDetail){
      this.getEditReason(payload);
    } else{
      this.createSchedule(payload);
    }
  }

  public createSchedule(payload: ScheduleMasterSchedulePayload){
    let createObs$ = this.scheduleMasterWrapperService.createDoctorSchedule(payload);
    if(this.isStation) {
      createObs$ = this.scheduleMasterWrapperService.createStationSchedule(payload);
    }

    createObs$
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe({
        next: () => {
          const message = this.translocoService.translate("schedule_created_successfully", {}, "scheduleMaster");
          this.utilityService.showSnackBarCloseLabel(message);

          this.onPlanAdd.emit();
          this.toggleDrawer();
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

	private getEditReason(payload: ScheduleMasterSchedulePayload) {
		this._matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					title: this.translocoService.selectTranslate("confirm_schedule_edit_title", {}, "scheduleMaster"),
					description: this.translocoService.selectTranslate("confirm_schedule_edit_desc", {}, "scheduleMaster"),
					icon: "placeholder",
					iconStatus: "primary",
					isNote: true,
					confirmColorBtn: "primaryDark",
					confirmBtnType: "primary",
					showConfirmIcon: true,
					confirmIcon: "check",
					confirmText: "confirm",
					isNoCallBack: true
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if(response.note) {
						payload.reason = response.note;
						this.updateCurrentSchedule(payload);
					}
				}
			});
	}

  private updateCurrentSchedule(payload: ScheduleMasterSchedulePayload){
    let createObs$ = this.scheduleMasterWrapperService.updateDoctorSchedule(payload);
    if(this.isStation) {
      createObs$ = this.scheduleMasterWrapperService.updateStationSchedule(payload);
    }

		const formValue = this.createScheduleForm.getRawValue();
		const finalScheduleFormValue = {
			frequency_repeats: formValue.frequency_repeats,
			frequency_type: formValue.frequency_type,
			scheduler_plan_details: formValue.scheduler_plan_details,
			schedule_start_date: formValue.schedule_start_date,
			schedule_end_date: formValue.schedule_end_date
		};

		payload.is_reschedule = this._formService.serializeObject(this.initialScheduleFormValue) !== this._formService.serializeObject(finalScheduleFormValue);

    createObs$
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe({
        next: () => {
          const message = this.translocoService.translate("schedule_updated_successfully", {}, "scheduleMaster");
          this.utilityService.showSnackBarCloseLabel(message);

          this.onPlanAdd.emit();
          this.toggleDrawer();
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

  public weekDayChanged(event: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>, index: number) {
    const selectedData = event as AutoCompleteOption<any>;

    const selectedIndex = this.schedulePlanFormArray?.controls.findIndex((_row, _rowIndex)=> _row.controls.service_day.value === selectedData.id && _rowIndex != index);

    if(selectedIndex > -1) {
      this.schedulePlanFormArray?.controls.at(index)?.controls.service_day.setValue(null);
      const message = this.translocoService.translate("day_already_selected", { day: selectedData.value }, "scheduleMaster");
      this.utilityService.showSnackBarCloseLabel(message,"error");
    } else if(this.schedulePlanFormArray?.controls.at(index)) {
      this.schedulePlanFormArray?.controls.at(index)?.controls.service_day.setValue(selectedData.id);
    }
  }

	public overBookToggle() {
		if(this.createScheduleForm.controls.allow_over_book.value) {
			this.createScheduleForm.controls.allowed_patients.removeValidators(Validators.required);
		} else {
			this.createScheduleForm.controls.allowed_patients.addValidators(Validators.required);
		}
		this.createScheduleForm.controls.allowed_patients.markAsTouched();
		this.createScheduleForm.controls.allowed_patients.updateValueAndValidity();
		this.createScheduleForm.updateValueAndValidity();
	}

	public autoFillStartEndDates() {
		if(!this.createScheduleForm.controls.frequency_repeats.value) {
			const scheduler_plan_details = this.createScheduleForm.controls.scheduler_plan_details.getRawValue();

      const serviceDates = scheduler_plan_details.map(row => row.service_date).filter(Boolean) as string[];

			if(serviceDates && serviceDates.length){
				const [minDate, maxDate] = getMinMaxDates(serviceDates, DAYJS_DATE_FORMAT, DATE_PAYLOAD_FORMAT);

				this.createScheduleForm.controls.schedule_start_date.setValue(minDate);
				this.createScheduleForm.controls.schedule_end_date.setValue(maxDate);
			}

    }
	}

	public showItemToggle(event: MatSlideToggleChange, index: number) {
		if(event.checked) {
			this.schedulePlanFormArray.controls.at(index)?.controls.time_request.clear();

			const timeRequestForm = this.fb.group<TimeRequestForm>(new TimeRequestForm());

			this.schedulePlanFormArray.controls.at(index)?.controls.time_request.push(timeRequestForm);

			this.schedulePlanFormArray.controls.at(index)?.controls.time_request.at(0).patchValue({
				start_time: "00:00",
				end_time: "23:59"
			});
		}
	}
}
