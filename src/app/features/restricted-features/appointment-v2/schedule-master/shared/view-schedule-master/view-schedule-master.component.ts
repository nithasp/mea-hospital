import { CommonModule } from "@angular/common";
import { finalize } from 'rxjs';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { DrawerComponent } from "@ui/drawer/drawer.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { TabLinksModule } from "@ui/tabs/tab-links/tab-links.module";
import { ViewScheduleIntervalComponent } from "../view-schedule-interval/view-schedule-interval.component";
import { MatDialog } from "@angular/material/dialog";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { ScheduleMasterWrapperService } from "@shared/services/local-services/wrapper/schedule-master-wrapper.service";
import { CopyScheduleComponent } from "../copy-schedule/copy-schedule.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { DutyTypeEnum } from "@shared/enums/schedule-master.enum";
import { getDifferenceBetweenTwoTimes } from "@shared/functions";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { CommonTimePipe } from "@shared/pipes/common-time.pipe";
import { ScheduleMasterScheduleViewModel } from "@shared/models/view/schedule-master-schedule.view";
import { ScheduleHistoryLogComponent } from "../schedule-history-log/schedule-history-log.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	standalone: true,
	selector: "app-view-schedule-master",
	templateUrl: "./view-schedule-master.component.html",
	styleUrls: ["./view-schedule-master.component.scss"],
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
export class ViewScheduleMasterComponent extends BaseComponent implements OnInit {
  @ViewChild("CopyScheduleComponent") CopyScheduleComponent: CopyScheduleComponent;
	@ViewChild("drawerViewSchedule") drawerViewSchComponent: DrawerComponent;
	@ViewChild("historyLogComponent") historyLogComponent!: ScheduleHistoryLogComponent;

	@Output() editedSchedule = new EventEmitter<any>();
	@Output() editedSchedulePlan = new EventEmitter<any>();
	@Output() deleteSchedule = new EventEmitter<void>();
	@Output() dutySet = new EventEmitter<void>();
	@Input() staffType: any;

	public isEdit: boolean;
	public isStation: boolean;
	public staffUlId: string;
	public statusEnum = StatusEnum;
	public activeTab: string = "schedule_plan";
	public isPlan: boolean = true;
	public loading: boolean;
	public scheduleViewModal: ScheduleMasterScheduleViewModel;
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
	) {
		super();
	}

	ngOnInit(): void {
		this.activatedRoute.params.pipe(this.pickUntil()).subscribe(params => {
			this.staffUlId = params["staffUlId"];
		});
	}

	public toggleDrawer() {
		this.drawerViewSchComponent.toggle();
	}

	public closeCall() {
		//this.drawerViewSchComponent.toggle();
		this.dutySet.emit();
	}

	public openEditSchedule(scheduleViewModal: any) {
		this.editedSchedule.emit(scheduleViewModal);
	}

	public openEditSchedulePlan(scheduleViewModal: any) {
		this.editedSchedulePlan.emit(scheduleViewModal);
	}

  public openCopySchedule(data: any) {
    this.CopyScheduleComponent.data = data;
    this.CopyScheduleComponent.typeStaff = this.staffType;
    this.CopyScheduleComponent.stationSelect?.loadDataFromServer();
    this.CopyScheduleComponent.stationGroup.reset();
    this.CopyScheduleComponent.newDoctor.reset();
		this.CopyScheduleComponent.toggleDrawer();
	}

	openDeleteScheduleModal(scheduleViewModal: ScheduleMasterScheduleViewModel) {
		let scheduleMasterId: number = scheduleViewModal.id;

		this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: "400px",
				data: {
					description: this.translocoService.selectTranslate("schedule_delete_desc", {}, "scheduleMaster"),
					title: this.translocoService.selectTranslate("delete_schedule", {}, "scheduleMaster"),
					deleteActionCallback: () => this.removeSchedule(scheduleMasterId, scheduleViewModal?.doctor_uuid),
					successMsg: this.translocoService.translate("schedule_deleted_successfully", {}, "scheduleMaster"),
					errorMsg: this.translocoService.translate("apt_already_available", {}, "scheduleMaster"),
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

  public findTimeDiff(startTime: string, endTime: string): string {
    const diff = getDifferenceBetweenTwoTimes(startTime, endTime);

    let diffArr = [];

    if(diff?.hours) {
      diffArr.push(`${diff.hours}Hr.`);
    }

    if(diff?.minutes) {
      diffArr.push(`${diff.minutes}Hr.`);
    }

    return (diffArr) ? `(${diffArr.join(" ")})` : ``;
  }

	public openHistoryLog(): void {
		this.getScheduleHistoryLogs();
		this.historyLogComponent?.toggleDrawer();
	}

	private getScheduleHistoryLogs() {
		if(!this.historyLogComponent) return;
		this.historyLogComponent.isLoading = true;
		this.scheduleMasterWrapperService
			.getScheduleHistoryLog(this.scheduleViewModal.id)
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
