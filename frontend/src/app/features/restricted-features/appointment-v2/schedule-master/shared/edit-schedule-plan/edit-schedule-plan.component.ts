import { formatLocalDate, getCurrentLocalDateTime, getCurrentLocalTime, parseDate } from '@shared/functions/date.functions';
import { formatTime } from '@shared/functions/date.functions';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter,OnInit, Output, ViewChild } from '@angular/core';
import { DrawerComponent } from '@ui/drawer/drawer.component';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ButtonComponent } from '@ui/button/button.component';
import { IconComponent } from '@ui/icon/icon.component';
import { BaseComponent } from '@shared/components/base/base.component';
import { ScheduleAppointmentViewModal } from '@shared/models/view/schedule-appointment.view';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
import { FormBuilder, FormGroup } from '@angular/forms';
import { SchedulePlanEditForm } from '@shared/models/forms/schedule-master-schedule.form';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { getCurrentDateTime } from '@shared/functions';
import { CardInnerComponent } from '@ui/cards/card-inner/card-inner.component';
import { SelectComponent } from '@ui/controls/select/select.component';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { InputDateComponent } from '@ui/controls/input-date/input-date.component';
import { InputTimeComponent } from '@ui/controls/input-time/input-time.component';
import { InputRadioComponent } from '@ui/controls/input-radio/input-radio.component';
import { EMPTY, Observable, finalize, forkJoin } from 'rxjs';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { IRadio } from '@ui/controls/input-radio/input-radio.interfaces';
import { getNumberFromString } from '@shared/functions/utility.functions';
import { InputTextComponent } from '@ui/controls/input-text/input-text.component';
import { InputTextareaComponent } from '@ui/controls/input-textarea/input-textarea.component';
import { InputSlideToggleComponent } from '@ui/controls/input-slide-toggle/input-slide-toggle.component';
import { ScheduleMasterWrapperService } from '@shared/services/local-services/wrapper/schedule-master-wrapper.service';
import { SchedulerPlanDetailEditPayload } from '@shared/models/payload/schedule-master-schedule.payload';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { DeleteDialogWrapperComponent } from '@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component';
import { MatDialog } from '@angular/material/dialog';
import { DIALOG_WIDTH } from '@shared/constants/utility';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { HospitalRoomHttpService } from "@shared/services/local-services/http/hospital-room-http.service";
import { HospitalRoomWrapperService } from '@shared/services/local-services/wrapper/hospital-room-wrapper.service';

@Component({
  standalone: true,
  selector: 'app-edit-schedule-plan',
  templateUrl: './edit-schedule-plan.component.html',
  styleUrls: ['./edit-schedule-plan.component.scss'],
  providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" },
		HospitalRoomHttpService,
		HospitalRoomWrapperService
	],
  imports: [
    CommonModule,
    DrawerComponent,
    IsEmptyPipe,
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
    TranslocoModule
  ]
})
export class EditSchedulePlanComponent extends BaseComponent implements OnInit{

  public editSchedulePlanForm: FormGroup<SchedulePlanEditForm>;

  @ViewChild("drawerCreateSchedulePlan") drawerCreateSchPlanComponent: DrawerComponent;
  @Output() updatedSchedulePlan = new EventEmitter<void>();

  public scheduleViewModal: ScheduleAppointmentViewModal;
  public frequencyTypeOptions: Array<AutoCompleteOption<any>>;
  public slotDurationOptions: Array<AutoCompleteOption<any>>;
  public visitTypeOptions: Array<AutoCompleteOption<any>>;
	public frequencyTypeRadioData: IRadio[] = [];
  public selectedSlotDuration: number | null;
  public todayDate = getCurrentDateTime();
  public isSubmitting = false;
  public isStation = false;
  public initialTime: { startTime: string; endTime: string };
  public currentTime: string;
	public editReason: string;
	public reloadRoom: boolean = false;
  constructor(
    public fb: FormBuilder,
    private sharedWrapperService: SharedWrapperService,
    private scheduleMasterWrapperService: ScheduleMasterWrapperService,
    private utilityService: UtilityService,
    private translocoService: TranslocoService,
		private _matDialog: MatDialog,
		private _hospitalRoomWrapperService: HospitalRoomWrapperService,
  ) {
    super();
  }
  ngOnInit(): void {
    this.editSchedulePlanForm = this.fb.group<SchedulePlanEditForm>(new SchedulePlanEditForm());
    this.getAppointmentEnum();
    this.subscribeToServiceDateChanges();
    this.currentTime = this.scheduleViewModal.plan_start_time;
  }
  private subscribeToServiceDateChanges(): void {
    this.editSchedulePlanForm.controls.service_date.valueChanges.pipe(this.pickUntil()).subscribe(value => {
      if (value) {
        const formattedDate = formatLocalDate(value, 'YYYY-MM-DD');
        this.checkCurrentDateOrNot(formattedDate);
      }
    });
  }
  public toggleDrawer() {
    this.todayDate = getCurrentDateTime();
    this.editSchedulePlanForm.patchValue({
      "service_date": this.scheduleViewModal.service_date,
      "start_time": this.scheduleViewModal.plan_start_time,
      "end_time": this.scheduleViewModal.plan_end_time,
      "slot_duration": this.scheduleViewModal.slot_duration.id,
      "allowed_patients": this.scheduleViewModal.allowed_patients,
      "allow_over_book": this.scheduleViewModal.allow_over_book ? true : false,
      "note": this.scheduleViewModal.note,
			"is_full_day": (formatTime(this.scheduleViewModal.plan_start_time) === "00:00" && formatTime(this.scheduleViewModal.plan_end_time) === "23:59"),
			"room_uuid": this.scheduleViewModal.room_uuid
    });

		this.initialTime = {
			startTime: this.scheduleViewModal.plan_start_time,
			endTime: this.scheduleViewModal.plan_end_time
		};

		this.reloadRoom = !this.reloadRoom;

    this.drawerCreateSchPlanComponent.toggle();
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

        },
      });
  }

  public setSelectedSlot(event: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
    const selectedData = event as AutoCompleteOption<any>;
    if(!selectedData) {
      this.selectedSlotDuration = null;
    }

    this.selectedSlotDuration = getNumberFromString(selectedData.value as string);
  }

	private getEditReason() {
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
						this.editReason = response.note;
						this.submitUpdateSchedulePlan();
					}
				}
			});
	}

  public submitUpdateSchedulePlan(){

    this.editSchedulePlanForm.markAllAsTouched();

    if (this.editSchedulePlanForm.invalid) {
      this.utilityService.scrollToError();
      return;
    }
    this.isSubmitting = true;
    const payload = SchedulerPlanDetailEditPayload.mapFromFormModel(
      this.editSchedulePlanForm.getRawValue() as any
    );

		payload.reason = this.editReason;

    let updateObs$ = this.scheduleMasterWrapperService.updateDoctorSchedulePlan(this.scheduleViewModal.id, payload);
    if(this.isStation) {
      updateObs$ = this.scheduleMasterWrapperService.updateStationSchedulePlan(this.scheduleViewModal.id, payload);
    }

    updateObs$
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => {
          this.isSubmitting = false;
        })
      )
      .subscribe({
        next: () => {
          const message = this.translocoService.translate("schedule_plan_updated_successfully", {}, "scheduleMaster");
          this.utilityService.showSnackBarCloseLabel(message);
          this.updatedSchedulePlan.emit();
          this.toggleDrawer();
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

	public checkAppointemnt() {
		const payload: any = {
			doctor_uuid: this.scheduleViewModal.staff_uuid,
			hospital_uuid: this.scheduleViewModal.hospital_uuid,
			start_date: parseDate(this.scheduleViewModal.service_date, "YYYY-MM-DD", "DD-MM-YYYY"),
			start_time: formatTime(this.initialTime.startTime),
			end_time: formatTime(this.initialTime.endTime),
			station_uuid: this.scheduleViewModal.station_uuid,
			department_uuid: this.scheduleViewModal.department_uuid,
		}

		if (!this.editSchedulePlanForm.invalid) {
			this.isSubmitting = true;

			let checkAptObs$: Observable<any> = this.scheduleMasterWrapperService.checkAppointment(payload, true);

			if(this.isStation) {
				checkAptObs$ = this.scheduleMasterWrapperService.checkStationAppointment(payload, true);
			}

			checkAptObs$
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isSubmitting = false))
				)
				.subscribe({
					next: response => {
						this.getEditReason();
					},
					error: err => {
						const message = this.translocoService.translate("edit_apt_not_allowed", {}, "scheduleMaster");
						this.utilityService.displayErrorSnackbarWithMessage(message);
					}
				});
		} else {
			this.editSchedulePlanForm.markAllAsTouched();
		}
	}

	public showItemToggle(event: MatSlideToggleChange) {
		if(event.checked) {
			this.editSchedulePlanForm.patchValue({
				start_time: "00:00",
				end_time: "23:59"
			});
		}
	}
  public checkCurrentDateOrNot(checkDate: any) {
    const currentLocalDate = getCurrentLocalDateTime('YYYY-MM-DD');

    if (checkDate === currentLocalDate) {
      this.currentTime = getCurrentLocalTime('HH:mm');
    } else {
      this.currentTime = "0:00";
  }
  }

  get getCurrentTime() {
    return this.currentTime;
  }

	public hospitalRoomListApi = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
			...pageConfig.q.filters,
			msoIdUlid: this.scheduleViewModal.hospital_uuid,
			deptIdUlid: this.scheduleViewModal.department_uuid,
			status: true
		};
		return this._hospitalRoomWrapperService.getAllHospitalRoomsForAutoComplete(pageConfig);
  };
}

