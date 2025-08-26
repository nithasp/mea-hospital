import { finalize } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { DIALOG_WIDTH_XL } from "@shared/constants/utility";
import { DutyTypeEnum } from "@shared/enums/schedule-master.enum";
import {
	formatDateTime,
	getCurrentLocalDateTime,
	getDifferenceBetweenTwoTimes,
	isAfter,
	isBefore,
	isTimeBetween
} from "@shared/functions";
import { ScheduleAppointmentViewModal } from "@shared/models/view/schedule-appointment.view";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";

import { CopyScheduleComponent } from "../copy-schedule/copy-schedule.component";
import { OffDutyDialogComponent } from "../off-duty-dialog/off-duty-dialog.component";
import { OnDutyDialogComponent } from "../on-duty-dialog/on-duty-dialog.component";
import { ViewScheduleIntervalComponent } from "../view-schedule-interval/view-schedule-interval.component";
import { ScheduleHistoryLogComponent } from "../schedule-history-log/schedule-history-log.component";

@Component({
	standalone: true,
	selector: "app-view-schedule",
	templateUrl: "./view-schedule.component.html",
	styleUrls: ["./view-schedule.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }],
	imports: [
		CommonModule,
		BlockInfoComponent,
		IsEmptyPipe,
		DrawerComponent,
		ChipSetComponent,
		InputSlideToggleComponent,
		ButtonComponent,
		IconComponent,
		CardInnerComponent,
		TranslocoModule,
		FlagComponent,
		TabLinksModule,
		UpdateAtInfoV2Component,
		ViewScheduleIntervalComponent,
		CopyScheduleComponent,
		ChipStatusComponent,
		LoaderContentComponent,
		ScheduleHistoryLogComponent,
		CommonTimePipe
	]
})
export class ViewScheduleComponent extends BaseComponent implements OnInit {
	@ViewChild("drawerViewSchedule") drawerViewSchComponent: DrawerComponent;
	@Output() editedSchedule = new EventEmitter<any>();
	@Output() editedSchedulePlan = new EventEmitter<any>();
	@Output() deleteSchedule = new EventEmitter<void>();
	@Output() dutySet = new EventEmitter<void>();
	@Input() staffType: any;
	@ViewChild("CopyScheduleComponent") CopyScheduleComponent: CopyScheduleComponent;
	@ViewChild("historyLogComponent") historyLogComponent!: ScheduleHistoryLogComponent;

	public isEdit: boolean;
	public isStation: boolean;
	public staffUlId: string;
	public statusEnum = StatusEnum;
	public activeTab: string = "schedule_plan";
	public isPlan: boolean = true;
	public loading: boolean;
	public scheduleViewModal: ScheduleAppointmentViewModal;
	public listingTabList: Array<{ key: string; icon: string }> = [
		{
			key: "this_schedule",
			icon: ""
		},
		{
			key: "schedule_plan",
			icon: ""
		}
	];
	public weekListBtn = ["Week1", "Week2", "Week3", "Week4", "Week5"];
	public dutyTypeEnum = DutyTypeEnum;

	constructor(
		private activatedRoute: ActivatedRoute,
		private matDialog: MatDialog,
		private translocoService: TranslocoService,
		private scheduleMasterWrapperService: ScheduleMasterWrapperService,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
			this.staffUlId = params["staffUlId"];
		});
	}

	public get isDatePast(): boolean {
		const currentDateTime = getCurrentLocalDateTime("YYYY-MM-DD HH:mm");
		const formattedEndTime = formatDateTime(this.scheduleViewModal?.end_time, "YYYY-MM-DD HH:mm");

		return isBefore(currentDateTime, formattedEndTime);
	}

	public get isPresentOrFuture(): boolean {
		const currentDateTime = getCurrentLocalDateTime("YYYY-MM-DD HH:mm");
		const formattedStartTime = formatDateTime(this.scheduleViewModal?.start_time, "YYYY-MM-DD HH:mm");
		const formattedEndTime = formatDateTime(this.scheduleViewModal?.end_time, "YYYY-MM-DD HH:mm");

		return (
			isTimeBetween(currentDateTime, formattedStartTime, formattedEndTime, "YYYY-MM-DD HH:mm") ||
			isAfter(currentDateTime, formattedStartTime)
		);
	}

	public get isEditable(): boolean {
		return (this.scheduleViewModal?.total ?? 0) > 0 && (this.scheduleViewModal?.total !== this.scheduleViewModal?.cancelled);
	}

	public toggleDrawer() {
		this.drawerViewSchComponent.toggle();
	}

	public closeCall() {
		//this.drawerViewSchComponent.toggle();
		this.dutySet.emit();
	}

	handleClickTab(key: string) {
		this.isPlan = key === "schedule_plan" ? true : false;
		this.activeTab = key;
	}

	public openEditSchedule(scheduleViewModal: ScheduleAppointmentViewModal) {
		this.editedSchedule.emit(scheduleViewModal);
	}

	public openEditSchedulePlan(scheduleViewModal: ScheduleAppointmentViewModal) {
		this.editedSchedulePlan.emit(scheduleViewModal);
	}

	public fetchScheduleData() {
		this.loading = true;

		let fetchObs$ = this.scheduleMasterWrapperService.getScheduleById(this.scheduleViewModal.schedule_master_obj.id);

		if (this.isStation) {
			fetchObs$ = this.scheduleMasterWrapperService.getStationScheduleById(
				this.scheduleViewModal.schedule_master_obj.id
			);
		}

		fetchObs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.loading = false))
			)
			.subscribe({
				next: (res: any) => {
					this.scheduleViewModal.schedule_master_payload = res?.data?.schedule_master_payload ?? null;
					// this.scheduleViewModal.room_details = res?.data?.room_details ?? null;
					this.scheduleViewModal.room_uuid =  res?.data?.room_uuid ?? null;
					let responseData = res?.data;
					responseData.allowed_patients = this.scheduleViewModal?.allowed_patients;
					responseData.slot_duration = this.scheduleViewModal?.slot_duration.name;
					responseData.allow_over_book = this.scheduleViewModal?.allow_over_book;
					this.CopyScheduleComponent.selectedStationId = [responseData.station_uuid];
					this.CopyScheduleComponent.data = responseData as any;
          this.CopyScheduleComponent.allowOverBookControl.setValue(!!responseData.allow_over_book);
					this.CopyScheduleComponent.typeStaff = this.staffType;
					this.CopyScheduleComponent.stationSelect?.loadDataFromServer();
					//this.toggleDrawer();
				},
				error: err => {
					console.log(err);

					this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
				}
			});
	}

	openDeleteScheduleModal(scheduleViewModal: ScheduleAppointmentViewModal) {
		let scheduleMasterId: number = scheduleViewModal.schedule_master_id
			? scheduleViewModal.schedule_master_id
			: scheduleViewModal.schedule_master_obj.id;

		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate("schedule_delete_desc", {}, "scheduleMaster"),
					title: this.translocoService.selectTranslate("delete_schedule", {}, "scheduleMaster"),
					deleteActionCallback: () => this.removeSchedule(scheduleMasterId, scheduleViewModal?.staff_uuid),
					successMsg: this.translocoService.translate("schedule_deleted_successfully", {}, "scheduleMaster")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) this.deleteSchedule.emit();
				}
			});
	}

	private removeSchedule = (scheduleId: number, staffUUID?: string) => {
		if (staffUUID) return this.scheduleMasterWrapperService.deleteDoctorSchedule(scheduleId);

		return this.scheduleMasterWrapperService.deleteStationSchedule(scheduleId);
	};

	openOffDuty(data: any) {
		this.matDialog
			.open(OffDutyDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				data: {
					staffDetails: data, // send staff-details
					isSchedule: false, // to set time-date details set true
					isStationSchedule: this.isStation
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
					this.dutySet.emit();
				}
			});
	}

	public openOnDuty(data: any) {
		this.matDialog
			.open(OnDutyDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH_XL,
				data: {
					staffDetails: data // send staff-details
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: any) => {
					this.dutySet.emit();
				}
			});
	}

	public openCopySchedule(data: any) {
		this.fetchScheduleData();
    this.CopyScheduleComponent.stationGroup.reset();
    this.CopyScheduleComponent.newDoctor.reset();
    this.CopyScheduleComponent.doctorName.reset();
    this.CopyScheduleComponent.serviceDayControl.reset();
    this.CopyScheduleComponent.serviceDateControl.reset();
		this.CopyScheduleComponent.toggleDrawer();
	}

	public findTimeDiff(startTime: string, endTime: string): string {
		const diff = getDifferenceBetweenTwoTimes(startTime, endTime);

		let diffArr = [];

		if (diff?.hours) {
			diffArr.push(`${diff.hours}Hr.`);
		}

		if (diff?.minutes) {
			diffArr.push(`${diff.minutes}Hr.`);
		}

		return diffArr ? `(${diffArr.join(" ")})` : ``;
	}

	public openHistoryLog(): void {
		this.getScheduleHistoryLogs();
		this.historyLogComponent?.toggleDrawer();
	}

	private getScheduleHistoryLogs() {
		if(!this.historyLogComponent) return;
		this.historyLogComponent.isLoading = true;
		this.scheduleMasterWrapperService
			.getScheduleHistoryLog(this.scheduleViewModal.schedule_master_obj.id, this.scheduleViewModal.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => this.historyLogComponent.isLoading = false)
			)
			.subscribe({
				next: response => {
					this.historyLogComponent.historyLogList = response ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
