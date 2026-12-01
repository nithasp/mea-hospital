import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { formatLocalDateTime, formatTime, getCurrentDateTime } from "@shared/functions";
import { OffDutyForm, OffDutyFormModel } from "@shared/models/forms/schedule-off-duty.form";
import { IScheduleMasterStaffFilters } from "@shared/models/interfaces/filters/IScheduleMasterStaffFilters";
import { ScheduleOffDutyPayload } from "@shared/models/payload/schedule-off-duty.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ScheduleMasterHttpService } from "@shared/services/local-services/http/schedule-master-http.service";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { Observable, finalize } from "rxjs";

@Component({
	selector: "app-off-duty-dialog",
	templateUrl: "./off-duty-dialog.component.html",
	styleUrls: ["./off-duty-dialog.component.scss"],
	standalone: true,
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" },
		ScheduleMasterWrapperService,
		ScheduleMasterHttpService
	],
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		InputSlideToggleComponent,
		InputRadioComponent,
		InputTimeComponent,
		InputDateComponent,
		FlagComponent,
		InputTextComponent,
		SelectComponent,
		DialogComponent,
		InputTextareaComponent,
		ButtonComponent,
		IconComponent
	]
})
export class OffDutyDialogComponent extends BaseComponent implements OnInit {
	public todayDate = getCurrentDateTime();
	public allDay = new FormControl<boolean>(false);
	public createScheduleForm: FormGroup<OffDutyForm>;
	public OFF_DUTY = "Off Duty";
	public setTimings: boolean = true;
	public offDutyEnum: number;
	public staffDetail: any;
	public companyDetails: any;
	public stationDetails: any;
	public isStationSchedule: boolean = false;
	public isDoctorSchedule: boolean = false;
	public paramsConfig: IScheduleMasterStaffFilters | any = {};
	public isLoading: boolean = false;

	constructor(
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<OffDutyDialogComponent>,
		private utilityService: UtilityService,
		private scheduleMasterWrapperService: ScheduleMasterWrapperService,
		private sharedWrapperService: SharedWrapperService,
		public fb: FormBuilder,
		@Inject(MAT_DIALOG_DATA) public data: any
	) {
		super();
	}

	ngOnInit(): void {
		this.isStationSchedule = this.data.isStationSchedule ? true : false;
		this.isDoctorSchedule = this.data.isDoctorSchedule ? true : false;
		this.setTimings = this.data.isSchedule ? true : false;
		this.staffDetail = this.data?.staffDetails?.schedule_master_obj; //TODO patch staffdetails to form here
		this.companyDetails = this.data?.companyDetails;
		this.stationDetails = this.data?.stationDetails;
		this.getEnumData();
		this.createScheduleForm = this.fb.group<OffDutyForm>(new OffDutyForm());

		if (!this.data.isSchedule) {
			if (this.data.isStationSchedule) {
				this.createScheduleForm.patchValue({
					id: this.data?.staffDetails?.id,
					hospital_uuid: this.staffDetail.hospital_uuid,
					department_uuid: this.staffDetail.department_uuid,
					station_uuid: this.staffDetail.station_uuid,
					station_name: this.staffDetail.station_name,
					schedule_start_date: this.staffDetail?.schedule_start_date,
					schedule_end_date: this.staffDetail?.schedule_end_date,
					duty_type: this.offDutyEnum,
					is_active: this.staffDetail?.is_active,
					full_day_off: this.staffDetail.full_day_off === null ? 0 : 1,
					duty_start_time: formatLocalDateTime(this.staffDetail.start_time, "hh:mm"),
					duty_end_time: formatLocalDateTime(this.staffDetail.end_time, "hh:mm")
				});
			} else {
				this.createScheduleForm.patchValue({
					id: this.data?.staffDetails?.id,
					hospital_uuid: this.staffDetail.hospital_uuid,
					department_uuid: this.staffDetail.department_uuid,
					doctor_uuid: this.staffDetail?.doctor_uuid,
					doctor_name: this.staffDetail?.doctor_name,
					station_uuid: this.staffDetail.station_uuid,
					station_name: this.staffDetail.station_name,
					schedule_start_date: this.staffDetail?.schedule_start_date,
					schedule_end_date: this.staffDetail?.schedule_end_date,
					duty_type: this.offDutyEnum,
					is_active: this.staffDetail?.is_active,
					full_day_off: this.staffDetail.full_day_off === null ? 0 : 1,
					duty_start_time: formatTime(this.data?.staffDetails?.plan_start_time),
					duty_end_time: formatTime(this.data?.staffDetails?.plan_end_time)
				});
			}
		}

		if (this.data.isSchedule) {
			if(this.data.isStationSchedule) {
				this.createScheduleForm.patchValue({
					id: this.data?.staffDetails?.id,
					doctor_uuid: null,
					doctor_name: null,
					station_uuid: this.stationDetails.idUlid,
					station_name: this.stationDetails.nurseStationName,
					hospital_uuid: this.stationDetails.institutionId,
					department_uuid: this.stationDetails.departmentId
				});
			} else {
				this.createScheduleForm.patchValue({
					doctor_uuid: this.data?.staffDetails?.idUlid
				});
			}
		}
	}

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({
				enum_type: EnumTypesApiEnum.STAFF_DUTY
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					let offDuty = response.find((ele: any) => ele.value === this.OFF_DUTY);
					this.offDutyEnum = offDuty?.id;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	showItemToggle(event: any) {
		this.allDay.setValue(event?.checked);
		if (event?.checked) {
			this.createScheduleForm.patchValue({
				duty_start_time: "00:00",
				duty_end_time: "23:59"
			});
		} else {
			this.createScheduleForm.patchValue({
				duty_start_time: null,
				duty_end_time: null
			});
		}
	}

	onClose() {
		this.matDialogRef.close();
	}

	public checkAppointemnt() {
    let payload: any = ScheduleOffDutyPayload.mapFromFormModel(
        this.createScheduleForm.getRawValue() as OffDutyFormModel
    );
    this.paramsConfig.doctor_uuid = payload.doctor_uuid;
    this.paramsConfig.hospital_uuid = payload.hospital_uuid;
    this.paramsConfig.start_date = payload.schedule_start_date;
    this.paramsConfig.start_time = payload.duty_start_time;
    this.paramsConfig.end_time = payload.duty_end_time;
    this.paramsConfig.station_uuid = payload.station_uuid;
    this.paramsConfig.department_uuid = payload.department_uuid;

    if (!this.createScheduleForm.invalid) {
        this.isLoading = true;

        let checkAptObs$: Observable<any> = this.scheduleMasterWrapperService.checkAppointment(payload, true);

        if (this.data.isStationSchedule) {
            checkAptObs$ = this.scheduleMasterWrapperService.checkStationAppointment(this.paramsConfig, true);
            checkAptObs$
                .pipe(
                    this.pickFirstOrUntil(),
                    finalize(() => (this.isLoading = false))
                )
                .subscribe({
                    next: response => {
                        this.onConfirm(payload);
                    },
                    error: err => {
                        const message = this.translocoService.translate("off_duty_not_allowed", {}, "scheduleMaster");
                        this.utilityService.displayErrorSnackbarWithMessage(message);
                    }
                });
        } else {
            this.scheduleMasterWrapperService
                .checkAppointment(this.paramsConfig, true)
                .pipe(
                    this.pickFirstOrUntil(),
                    finalize(() => (this.isLoading = false))
                )
                .subscribe({
                    next: response => {
                        this.onConfirm(payload);
                    },
                    error: err => {
                        const message = this.translocoService.translate("off_duty_not_allowed", {}, "scheduleMaster");
                        this.utilityService.displayErrorSnackbarWithMessage(message);
                    }
                });
        }
    } else {
        this.createScheduleForm.markAllAsTouched();
    }
}


	onConfirm(payload: ScheduleOffDutyPayload | any) {
		this.isLoading = true;
		let updateObs$ = this.scheduleMasterWrapperService.updateOnOffDuty(this.offDutyEnum, payload);
		if (this.isStationSchedule) {
			updateObs$ = this.scheduleMasterWrapperService.updateStationOnOffDuty(this.offDutyEnum, payload);
		}
		delete payload["duty_type"];
		updateObs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					console.log(response);
					this.utilityService.showSnackBarCloseLabel(response.toString());
					this.matDialogRef.close(true);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onDateFromSelected(selected: any, val: boolean) {
		console.log(selected);
		if (val) {
		} else {
		}
	}

	onDateToSelected(selectedTo: any, val: boolean) {
		console.log(selectedTo);
	}
}
