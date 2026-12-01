import { CalendarView } from "angular-calendar";
import { finalize } from "rxjs/operators";
import moment from "moment";

import { AfterViewInit, Component, ElementRef, Inject, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { PatientAppointmentStatusEnum } from "@shared/enums/patient-appointment.enum";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { AppointmentManagementWrapperService } from "@shared/services/local-services/wrapper/appointment-management-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

export interface Appointment {
	aptTime: string;
	patientName: string;
	patientID: string;
	contactNumber: string;
	department: string;
	station: string;
	status: string;
	isConfirmed: any;
}

@Component({
	selector: "app-appointment-patient-list-popup",
	templateUrl: "./appointment-patient-list-popup.component.html",
	styleUrls: ["./appointment-patient-list-popup.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "appointmentManagement" }]
})
export class AppointmentPatientListPopupComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("statusTemplate") private statusTemplate: TemplateRef<ElementRef<HTMLElement>>;
	@ViewChild("actionTemplate") private actionTemplate: TemplateRef<ElementRef<HTMLElement>>;

	protected readonly PatientAppointmentStatusEnum = PatientAppointmentStatusEnum;
	protected readonly StatusEnum = StatusEnum;
	protected readonly statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[PatientAppointmentStatusEnum.SCHEDULED]: StatusEnum.primary,
			[PatientAppointmentStatusEnum.RESCHEDULED]: StatusEnum.danger
		})
	);
	public isLoading: boolean;
	public totalItems: number;
	public pageNumber: number;
	public columns: any;
	isFilterEmpty: boolean;
	patientList: any[];

	constructor(
		private translocoService: TranslocoService,
		private appointmentManagement: AppointmentManagementWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			start_time: string;
			end_time: string;
			view: CalendarView;
			service_date: any;
			doctor_uuid: string;
			hospital_uuid: string;
			department_uuid: string;
			station_uuid: string;
			masScheduleIds: any;
			schedulerStationId: any;
		}
	) {
		super();
	}

	public pageConfig: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	ngOnInit(): void {
		this.setDefaultPageV2(this.pageConfig);
		this.loadPatientScheduleList();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("apt_time", {}, "appointmentManagement"),
				valueFieldPath: ["aptTime"],
				fieldId: "aptTime"
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "appointmentManagement"),
				valueFieldPath: ["patientName"],
				fieldId: "patientName"
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "appointmentManagement"),
				valueFieldPath: ["patientID"],
				fieldId: "patientID"
			},
			{
				columnLabel: this.translocoService.selectTranslate("appointment_note", {}, "appointmentManagement"),
				valueFieldPath: ["appointmentNote"],
				fieldId: "appointmentNote",
				width: "8rem"
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "appointmentManagement"),
				valueFieldPath: ["department"],
				fieldId: "department"
			},
			{
				columnLabel: this.translocoService.selectTranslate("station", {}, "appointmentManagement"),
				valueFieldPath: ["station"],
				fieldId: "station"
			},
			{
				columnLabel: this.translocoService.selectTranslate("doctor", {}, "appointmentManagement"),
				valueFieldPath: ["doctor_name"],
				fieldId: "doctor_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "appointmentManagement"),
				valueFieldPath: ["status"],
				fieldId: "status",
				class: "align-top",
				width: "6rem",
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: "",
				valueFieldPath: ["isConfirmed"],
				fieldId: "isConfirmed",
				cellTemplate: this.actionTemplate
			}
		];
	}

	loadPatientScheduleList() {
		const date = moment(this.data.service_date).format("DD-MM-YYYY");

		this.isLoading = true;
		const filters: any = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: "desc",
			sort_on: "updated_at",
			date_range: {
				type: "range",
				date_from: date,
				date_to: date
			},
			doctor_uuid: this.data.doctor_uuid,
			start_time: this.data.start_time ?? "",
			end_time: this.data.end_time ?? "",
			hospital_uuid: this.data.hospital_uuid,
			department_uuid: this.data.department_uuid,
			station_uuid: this.data.station_uuid,
			mas_schedule_id: this.data.masScheduleIds,
			scheduler_station_id: this.data.schedulerStationId,
		};
		this.appointmentManagement
			.getAppointmentList(filters)
			.pipe(finalize(() => (this.isLoading = false)))
			.subscribe({
				next: response => {
					this.patientList = response.content.map(item => ({
						aptTime: item.appointmentStartTime || "",
						appointmentNote: item.appointmentNote || "",
						department: item.departmentName || "",
						patientID: String(item.patientId) || "",
						patientName: item.patientName || "",
						station: item.stationName || "",
						status: item.appointmentStatus.name || "",
						isConfirmed: item.isConfirmed || "",
						doctor_name: item.doctorName || "",
					}));

					this.totalItems = response.total_elements;
				}
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPatientScheduleList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPatientScheduleList();
	}
}
