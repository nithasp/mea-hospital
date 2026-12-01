import { finalize } from "rxjs";
import moment from "moment";

import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { formatTimeSecond, parseDate } from "@shared/functions";
import { OperationTimeForm } from "@shared/models/forms/operation-time.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";

import { UpdateAtInfoV2Component } from "../../../../../../../shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { BlockInfoComponent } from "../../../../../../../ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "../../../../../../../ui/button/button.component";
import { InputDateComponent } from "../../../../../../../ui/controls/input-date/input-date.component";
import { InputTimeComponent } from "../../../../../../../ui/controls/input-time/input-time.component";
import { IconComponent } from "../../../../../../../ui/icon/icon.component";
import { LoaderContentComponent } from "../../../../../../../ui/loaders/loader-content/loader-content.component";
import { formatLocalDateTime } from "@shared/functions/date.functions";

@Component({
	selector: "app-time-view-or-request",
	templateUrl: "./time-view-or-request.component.html",
	styleUrls: ["./time-view-or-request.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		InputDateComponent,
		InputTimeComponent,
		UpdateAtInfoV2Component,
		TranslocoModule,
		LoaderContentComponent
	]
})
export class TimeViewOrRequestComponent extends BaseComponent implements OnInit {
	public timeFormControl: FormGroup<OperationTimeForm>;
	public requestId: number;
	public id: number;
	public preId: number | null = null;
	public isLoading = true;
  public updatedByName: string;
	public updateAt: any;
	public culOperationHors: any = "--";
	public culOperationMin: any = "--";
	public culORRoomHors: any = "--";
	public culORRoomMin: any = "--";
	public culAnesthesiaHors: any = "--";
	public culAnesthesiaMin: any = "--";
	public culRRHors: any = "--";
	public culRRMin: any = "--";

	constructor(
		private fb: FormBuilder,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private utilityService: UtilityService,
		private activateRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.requestId = params.id;
		});

		this.initializeForm();
	}

	setCulForm(value: any): void {
		this.culForm();
	}

	initializeForm() {
		this.orPatientListWrapperService
			.getInfoTime(this.requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (!response) {
						this.timeFormControl = this.fb.group({
							or_request_id: new FormControl(+this.requestId),
							waiting_start_date: new FormControl(null),
							waiting_start_time: new FormControl(null),
							or_room_start_date: new FormControl(null),
							or_room_end_date: new FormControl(null),
							or_room_in_time: new FormControl(null),
							or_room_out_time: new FormControl(null),
							anesthesia_start_date: new FormControl(null),
							anesthesia_end_date: new FormControl(null),
							anesthesia_in_time: new FormControl(null),
							anesthesia_out_time: new FormControl(null),
							operation_start_date: new FormControl(null),
							operation_end_date: new FormControl(null),
							operation_in_time: new FormControl(null),
							operation_out_time: new FormControl(null),
							rr_start_date: new FormControl(null),
							rr_start_time: new FormControl(null),
							rr_end_date: new FormControl(null),
							rr_end_time: new FormControl(null)
						});
					} else {
						if (response.id) this.id = response.id;
						let waitingStartTime = null;
						let orRoomInTime = null;
						let orRoomOutTime = null;
						let anesthesiaInTime = null;
						let anesthesiaOutTime = null;
						let operationInTime = null;
						let operationOutTime = null;
						let rrStartTime = null;
						let rrEndTime = null;

						if (response.waiting_start_time) {
							waitingStartTime = parseDate(response.waiting_start_time, "HH:mm:ss", "hh:mm A");
						}
						if (response.or_room_in_time) {
							orRoomInTime = parseDate(response.or_room_in_time, "HH:mm:ss", "hh:mm A");
						}
						if (response.or_room_out_time) {
							orRoomOutTime = parseDate(response.or_room_out_time, "HH:mm:ss", "hh:mm A");
						}
						if (response.anesthesia_in_time) {
							anesthesiaInTime = parseDate(response.anesthesia_in_time, "HH:mm:ss", "hh:mm A");
						}
						if (response.anesthesia_out_time) {
							anesthesiaOutTime = parseDate(response.anesthesia_out_time, "HH:mm:ss", "hh:mm A");
						}
						if (response.operation_in_time) {
							operationInTime = parseDate(response.operation_in_time, "HH:mm:ss", "hh:mm A");
						}
						if (response.operation_out_time) {
							operationOutTime = parseDate(response.operation_out_time, "HH:mm:ss", "hh:mm A");
						}
						if (response.rr_start_time) {
							rrStartTime = parseDate(response.rr_start_time, "HH:mm:ss", "hh:mm A");
						}
						if (response.rr_end_time) {
							rrEndTime = parseDate(response.rr_end_time, "HH:mm:ss", "hh:mm A");
						}

						this.timeFormControl = this.fb.group({
							or_request_id: new FormControl(+this.requestId),
							waiting_start_date: new FormControl(response.waiting_start_date ,{
                validators: [Validators.required],
                nonNullable: true
              }),
							waiting_start_time: new FormControl(waitingStartTime||null),
							or_room_start_date: new FormControl(response.or_room_start_date ,{
                validators: [Validators.required],
                nonNullable: true
              }),
							or_room_end_date: new FormControl(response.or_room_end_date ,{
                validators: [Validators.required],
                nonNullable: true
              }),
							or_room_in_time: new FormControl(orRoomInTime),
							or_room_out_time: new FormControl(orRoomOutTime),
							anesthesia_start_date: new FormControl(response.anesthesia_start_date ,{
                validators: [Validators.required],
                nonNullable: true
              }),
							anesthesia_end_date: new FormControl(response.anesthesia_end_date,{
                validators: [Validators.required],
                nonNullable: true
              }),
							anesthesia_in_time: new FormControl(anesthesiaInTime),
							anesthesia_out_time: new FormControl(anesthesiaOutTime),
							operation_start_date: new FormControl(response.operation_start_date ,{
                validators: [Validators.required],
                nonNullable: true
              }),
							operation_end_date: new FormControl(response.operation_end_date,{
                validators: [Validators.required],
                nonNullable: true
              }),
							operation_in_time: new FormControl(operationInTime),
							operation_out_time: new FormControl(operationOutTime),
							rr_start_date: new FormControl(response.rr_start_date ,{
                validators: [Validators.required],
                nonNullable: true
              }),
							rr_start_time: new FormControl(rrStartTime),
							rr_end_date: new FormControl(response.rr_end_date ,{
                validators: [Validators.required],
                nonNullable: true
              }),
							rr_end_time: new FormControl(rrEndTime)
						});

						this.updateAt = response.updated_at ? formatLocalDateTime(response.updated_at, "DD-MM-YYYY, hh:mm a") : "";
						this.updatedByName = response.updated_by_name ?? "";

						this.culForm();
					}
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	culForm() {
		const FormControl = this.timeFormControl.controls;
		if (
			FormControl.operation_start_date.value &&
			FormControl.operation_end_date.value &&
			FormControl.operation_in_time.value &&
			FormControl.operation_out_time.value
		) {
			const startDateTime = moment(
				`${FormControl.operation_start_date.value} ${FormControl.operation_in_time.value}`,
				"YYYY-MM-DD HH:mm"
			);
			const endDateTime = moment(
				`${FormControl.operation_end_date.value} ${FormControl.operation_out_time.value}`,
				"YYYY-MM-DD HH:mm"
			);

			const diff = endDateTime.diff(startDateTime);
			const duration = moment.duration(diff);

			this.culOperationHors = duration.hours();
			this.culOperationMin = duration.minutes();
		}

		if (
			FormControl.anesthesia_start_date.value &&
			FormControl.anesthesia_end_date.value &&
			FormControl.anesthesia_in_time.value &&
			FormControl.anesthesia_out_time.value
		) {
			const startDateTime = moment(
				`${FormControl.anesthesia_start_date.value} ${FormControl.anesthesia_in_time.value}`,
				"YYYY-MM-DD HH:mm"
			);
			const endDateTime = moment(
				`${FormControl.anesthesia_end_date.value} ${FormControl.anesthesia_out_time.value}`,
				"YYYY-MM-DD HH:mm"
			);

			const diff = endDateTime.diff(startDateTime);
			const duration = moment.duration(diff);

			this.culAnesthesiaHors = duration.hours();
			this.culAnesthesiaMin = duration.minutes();
		}

		if (
			FormControl.or_room_start_date.value &&
			FormControl.or_room_end_date.value &&
			FormControl.or_room_in_time.value &&
			FormControl.or_room_out_time.value
		) {
			const startDateTime = moment(
				`${FormControl.or_room_start_date.value} ${FormControl.or_room_in_time.value}`,
				"YYYY-MM-DD HH:mm"
			);
			const endDateTime = moment(
				`${FormControl.or_room_end_date.value} ${FormControl.or_room_out_time.value}`,
				"YYYY-MM-DD HH:mm"
			);

			const diff = endDateTime.diff(startDateTime);
			const duration = moment.duration(diff);

			this.culORRoomHors = duration.hours();
			this.culORRoomMin = duration.minutes();
		}

		if (
			FormControl.rr_start_date.value &&
			FormControl.rr_end_date.value &&
			FormControl.rr_start_time.value &&
			FormControl.rr_end_time.value
		) {
			const startDateTime = moment(
				`${FormControl.rr_start_date.value} ${FormControl.rr_start_time.value}`,
				"YYYY-MM-DD HH:mm"
			);
			const endDateTime = moment(
				`${FormControl.rr_end_date.value} ${FormControl.rr_end_time.value}`,
				"YYYY-MM-DD HH:mm"
			);

			const diff = endDateTime.diff(startDateTime);
			const duration = moment.duration(diff);

			this.culRRHors = duration.hours();
			this.culRRMin = duration.minutes();
		}
	}

	timePayload(item: any) {
		if (item) {
			return formatTimeSecond(item);
		}

		return null;
	}

	datePayload(item: any) {
		if (item) {
			return parseDate(item, "YYYY-MM-DD");
		}

		return null;
	}

	onSave() {
    if (this.timeFormControl.invalid) return;
		this.timeFormControl.controls.waiting_start_time.setValue(
			this.timePayload(this.timeFormControl.controls.waiting_start_time.value)
		);

		this.timeFormControl.controls.or_room_in_time.setValue(
			this.timePayload(this.timeFormControl.controls.or_room_in_time.value)
		);

		this.timeFormControl.controls.or_room_out_time.setValue(
			this.timePayload(this.timeFormControl.controls.or_room_out_time.value)
		);

		this.timeFormControl.controls.anesthesia_in_time.setValue(
			this.timePayload(this.timeFormControl.controls.anesthesia_in_time.value)
		);

		this.timeFormControl.controls.anesthesia_out_time.setValue(
			this.timePayload(this.timeFormControl.controls.anesthesia_out_time.value)
		);

		this.timeFormControl.controls.operation_in_time.setValue(
			this.timePayload(this.timeFormControl.controls.operation_in_time.value)
		);

		this.timeFormControl.controls.operation_out_time.setValue(
			this.timePayload(this.timeFormControl.controls.operation_out_time.value)
		);

		this.timeFormControl.controls.rr_start_time.setValue(
			this.timePayload(this.timeFormControl.controls.rr_start_time.value)
		);

		this.timeFormControl.controls.rr_end_time.setValue(
			this.timePayload(this.timeFormControl.controls.rr_end_time.value)
		);

		this.timeFormControl.controls.waiting_start_date.setValue(
			this.datePayload(this.timeFormControl.controls.waiting_start_date.value)
		);

		this.timeFormControl.controls.or_room_start_date.setValue(
			this.datePayload(this.timeFormControl.controls.or_room_start_date.value)
		);

		this.timeFormControl.controls.or_room_end_date.setValue(
			this.datePayload(this.timeFormControl.controls.or_room_end_date.value)
		);

		this.timeFormControl.controls.anesthesia_start_date.setValue(
			this.datePayload(this.timeFormControl.controls.anesthesia_start_date.value)
		);

		this.timeFormControl.controls.anesthesia_end_date.setValue(
			this.datePayload(this.timeFormControl.controls.anesthesia_end_date.value)
		);

		this.timeFormControl.controls.operation_start_date.setValue(
			this.datePayload(this.timeFormControl.controls.operation_start_date.value)
		);

		this.timeFormControl.controls.operation_end_date.setValue(
			this.datePayload(this.timeFormControl.controls.operation_end_date.value)
		);

		this.timeFormControl.controls.rr_start_date.setValue(
			this.datePayload(this.timeFormControl.controls.rr_start_date.value)
		);

		this.timeFormControl.controls.rr_end_date.setValue(
			this.datePayload(this.timeFormControl.controls.rr_end_date.value)
		);

		if (!this.id) {
			this.orPatientListWrapperService
				.addInfoTime(this.timeFormControl.value)
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: data => {
						this.id = data.id;
						this.utilityService.showSnackBarCloseLabel("Time Added Successfully");
						this.initializeForm();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			this.orPatientListWrapperService
				.updateInfoTime(+this.id, this.timeFormControl.value)
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: data => {
						this.utilityService.showSnackBarCloseLabel("Time Updated Successfully");
						this.initializeForm();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		}
	}
}
