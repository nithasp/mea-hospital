import { finalize } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OffDutyForm, OffDutyFormModel } from "@shared/models/forms/schedule-off-duty.form";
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

@Component({
	selector: "app-on-duty-dialog",
	templateUrl: "./on-duty-dialog.component.html",
	styleUrls: ["./on-duty-dialog.component.scss"],
	standalone: true,
	providers: [
		{
			provide: TRANSLOCO_SCOPE,
			useValue: "scheduleMaster"
		},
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
export class OnDutyDialogComponent extends BaseComponent implements OnInit {
	notes = new FormControl("", { validators: [Validators.required] });
	public createScheduleForm: FormGroup<OffDutyForm>;
	public ON_DUTY = "On Duty";
	public onDutyEnum: number;
	public staffDetail: any;
	public isLoading: boolean = false;

	constructor(
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private matDialogRef: MatDialogRef<OnDutyDialogComponent>,
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private scheduleMasterWrapperService: ScheduleMasterWrapperService,
		public fb: FormBuilder,
		@Inject(MAT_DIALOG_DATA) public data: any
	) {
		super();
	}

	ngOnInit(): void {
		//patch data
		this.staffDetail = this.data?.staffDetails?.schedule_master_obj; //TODO patch staffdetails to form here

		this.createScheduleForm = this.fb.group<OffDutyForm>(new OffDutyForm());
		this.getEnumData();

		this.createScheduleForm.patchValue({
			id: this.data?.staffDetails?.id, //set schedule-master ID
			hospital_uuid: this.staffDetail.hospital_uuid,
			department_uuid: this.staffDetail.doctor_uuid,
			doctor_uuid: this.staffDetail.doctor_uuid,
			doctor_name: this.staffDetail.doctor_name,
			station_uuid: this.staffDetail.station_uuid,
			station_name: this.staffDetail.station_name,
			is_active: this.data?.staffDetails?.is_active
		});
	}

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({
				enum_type: EnumTypesApiEnum.STAFF_DUTY
			})
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					let onDuty = response.find((ele: any) => ele.value === this.ON_DUTY);
					this.onDutyEnum = onDuty?.id;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onClose() {
		this.matDialogRef.close();
	}

	onConfirm() {
		if (this.createScheduleForm.invalid) {
			this.createScheduleForm.markAllAsTouched();
		}
		this.isLoading = true;

		let payload: any = ScheduleOffDutyPayload.mapFromFormModel(
			this.createScheduleForm.getRawValue() as OffDutyFormModel
		);

		delete payload["off_duty_note"];
		payload.on_duty_note = this.notes.value;
		delete payload["duty_type"];
		delete payload["duty_start_time"];
		delete payload["duty_end_time"];
		delete payload["full_day_off"];
		delete payload["schedule_start_date"];
		delete payload["schedule_end_date"];

		const updateOnOffDuty$ = payload.doctor_uuid
			? this.scheduleMasterWrapperService.updateOnOffDuty(this.onDutyEnum, payload)
			: this.scheduleMasterWrapperService.updateStationOnOffDuty(this.onDutyEnum, payload);

		updateOnOffDuty$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(response.toString());
					this.matDialogRef.close(true);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
