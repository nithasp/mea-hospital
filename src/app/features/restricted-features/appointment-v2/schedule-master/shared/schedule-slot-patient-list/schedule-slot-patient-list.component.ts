import { formatDateTime, formatLocalDateTime } from '@shared/functions/date.functions';
import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from "@angular/material/dialog";
import { ButtonComponent } from '@ui/button/button.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { IconComponent } from '@ui/icon/icon.component';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { PageEvent } from '@angular/material/paginator';
import { BaseComponent } from '@shared/components/base/base.component';
import { Sort } from '@angular/material/sort';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { PAGE_SIZE_SM, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { ScheduleMasterWrapperService } from '@shared/services/local-services/wrapper/schedule-master-wrapper.service';
import { AppointmentManagementViewModel } from '@shared/models/view/appointment-management.view';
import { IScheduleAppointmentFilters } from '@shared/models/interfaces/filters/IScheduleMasterStaffFilters';
import { finalize } from 'rxjs';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { ScheduleAppointmentViewModal } from '@shared/models/view/schedule-appointment.view';
import { Router } from '@angular/router';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { ChipComponent } from '@ui/chips/chip/chip.component';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { PatientAppointmentStatusEnum } from '@shared/enums/patient-appointment.enum';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    IconComponent,
    ButtonComponent,
    DialogComponent,
    TranslocoModule,
    GenericTableModule,
    ChipComponent,
		IsEmptyPipe
  ],
  selector: 'app-schedule-slot-patient-list',
  templateUrl: './schedule-slot-patient-list.component.html',
  styleUrls: ['./schedule-slot-patient-list.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "scheduleMaster" }]
})
export class ScheduleSlotPatientListComponent extends BaseComponent implements AfterViewInit{

  public columns: any = [];
  public pageConfig: IScheduleAppointmentFilters = {
    page_no: 1,
    page_size: PAGE_SIZE_SM,
  };
  public isLoading: boolean;
  public totalItems: number;
  public pageNumber: number;
  public aptList: AppointmentManagementViewModel[];

  protected readonly statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[PatientAppointmentStatusEnum.SCHEDULED]: StatusEnum.primary,
			[PatientAppointmentStatusEnum.RESCHEDULED]: StatusEnum.danger,
      [PatientAppointmentStatusEnum.MISSED]: StatusEnum.missed,
		  [PatientAppointmentStatusEnum.VISITED]: StatusEnum.cyan,
      [PatientAppointmentStatusEnum.CANCELLED]: StatusEnum.error
		})
	);

  protected readonly PatientAppointmentStatusEnum = PatientAppointmentStatusEnum;
	protected readonly StatusEnum = StatusEnum;

  constructor(
    private translocoService: TranslocoService,
    private scheduleMasterWrapperService: ScheduleMasterWrapperService,
    private utilityService: UtilityService,
    private router: Router,
    private matDialogRef: MatDialogRef<ScheduleSlotPatientListComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      scheduleData: ScheduleAppointmentViewModal[],
      type: "doctor" | "other_staff" | "station"
      viewMode?: "day" | "week" | "month"
    }
  ) {
    super();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setPageConfig();
      this.setTableConfig();
      this.loadAptList();
    }, TABLE_LOAD_DELAY);
  }

  private setPageConfig() {
    const scheduleIds = this.data.scheduleData.map(row => row.id);
    this.pageConfig = {
      page_no: 1,
      page_size: PAGE_SIZE_SM,
      sort_as: "asc",
      sort_on: "appointment_start_time"
    };

		if(this.data.type === "station") {
			this.pageConfig.scheduler_station_id = scheduleIds;
		} else {
			this.pageConfig.mas_schedule_id = scheduleIds;
		}

    if(this.data.viewMode !== "month") {
      this.pageConfig.start_time = formatDateTime(this.data.scheduleData[0].start_time, "HH:mm");
        this.pageConfig.end_time = formatDateTime(this.data.scheduleData[0].end_time, "HH:mm");
    }

  }

  public pageChanged(data: PageEvent) {
    this.setFilterPageV2(this.pageConfig, data);
    this.loadAptList();
  }

  public sortChanged(data: Sort) {
    this.setSortFieldsV2(this.pageConfig, data);
    this.loadAptList();
  }

  private setTableConfig() {
    this.columns = [
      {
        columnLabel: this.translocoService.selectTranslate("apt_time", {}, "scheduleMaster"),
        valueFieldPath: ["appointmentStartTime"],
        fieldId: "appointmentStartTime",
        sortable: true,
      },{
        columnLabel: this.translocoService.selectTranslate("patient_name", {}, "scheduleMaster"),
        valueFieldPath: ["patientName"],
        fieldId: "patientName",
        sortable: true,
      },{
        columnLabel: this.translocoService.selectTranslate("patient_id", {}, "scheduleMaster"),
        valueFieldPath: ["patientId"],
        fieldId: "patientId",
        sortable: true,
      },{
				columnLabel: this.translocoService.selectTranslate("doctor", {}, "scheduleMaster"),
				valueFieldPath: ["doctorName"],
				fieldId: "doctor_name"
			},{
        columnLabel: this.translocoService.selectTranslate("contact_no", {}, "scheduleMaster"),
        valueFieldPath: ["contactNumber"],
        fieldId: "contactNumber",
        sortable: false,
      },{
        columnLabel: this.translocoService.selectTranslate("status", {}, "scheduleMaster"),
        valueFieldPath: null,
        fieldId: "status",
        sortable: false,
      },{
        valueFieldPath: null,
        fieldId: "action",
        sortable: false,
        pinned: "right"
      },
    ];
  }

  public loadAptList() {
    this.isLoading = true;

    this.scheduleMasterWrapperService
      .getAllSlotBaseAppointments(this.pageConfig)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: response => {
          this.aptList = response.content ?? [];
          this.totalItems = response.total_elements ?? 0;
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      })
  }

  public goToAptMgmt() {
    this.matDialogRef.close();
    this.router.navigateByUrl(`${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}`);
  }
}
