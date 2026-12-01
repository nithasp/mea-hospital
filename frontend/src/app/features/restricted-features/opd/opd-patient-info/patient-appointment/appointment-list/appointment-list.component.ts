import { AfterViewInit, Component, EventEmitter, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AppointmentDetailComponent } from "./appointment-detail/appointment-detail.component";
import {
	formatLocalDateTime,
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { PatientAppointmentViewModel } from "@shared/models/view/patient-appointment.view";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { IBtnDateFilterConfig, IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { IPatientAppointmenrFilter } from "@shared/models/interfaces/filters/IPatientAppointmentFilter";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { finalize, forkJoin, merge } from "rxjs";
import { PatientAppointmentStatusEnum } from "@shared/enums/patient-appointment.enum";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { AppointmentListFilterHelper } from "./appointment-list-filter.helper";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { NurseStationTypeEnum } from "@shared/enums/nurse-station-type.enum";
import { PatientAppointmentWrapperService } from "@shared/services/local-services/wrapper/patient-appointment-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { ActivatedRoute, Router } from "@angular/router";

@Component({
	selector: "app-appointment-list",
	templateUrl: "./appointment-list.component.html",
	styleUrls: ["./appointment-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class AppointmentListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("appointmentDetailComponent") appointmentDetailComponent: AppointmentDetailComponent;
	@ViewChild("noteTemplate") noteTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	@Output() appointmentListEditEmit: EventEmitter<PatientAppointmentViewModel> =
		new EventEmitter<PatientAppointmentViewModel>();
	@Output() listCancelEmit: EventEmitter<PatientAppointmentViewModel> = new EventEmitter<PatientAppointmentViewModel>();
	@Output() listPrintEmit: EventEmitter<PatientAppointmentViewModel> = new EventEmitter<PatientAppointmentViewModel>();

	public visitDetail: VisitViewModel;
	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.PATIENT_APPOINTMENT_LIST);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;
	public filterSelectedDepartment: string;
	public startDateFilterConfig: IBtnDateFilterConfig;
	public patientAppointmentList: PatientAppointmentViewModel[] = [];
	public columns: ITableColumn<PatientAppointmentViewModel>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: IPatientAppointmenrFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    sort_on: 'appointment_date',
    sort_as: 'desc',
	} as any;
	public totalItems: number = 0;
	public statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[PatientAppointmentStatusEnum.SCHEDULED]: StatusEnum.primary,
			[PatientAppointmentStatusEnum.RESCHEDULED]: StatusEnum.danger,
			[PatientAppointmentStatusEnum.VISITED]: StatusEnum.success,
			[PatientAppointmentStatusEnum.MISSED]: StatusEnum.neutral,
			[PatientAppointmentStatusEnum.CANCELLED]: StatusEnum.error
		})
	);
	public PatientAppointmentStatusEnum = PatientAppointmentStatusEnum;
	public isPopoverVisible = false;
	public activeFilter: IFiltersComboConfig = {} as any;
	public filtersComboList: IFiltersComboConfig[] = [];
	public resetBtnFilter = { value: false };
	public facilityResourceType: number;
	public stationType: number;
	private currentRoute: string;
	public isViewOnly: boolean;

	constructor(
		private patientAppointmentWrapperService: PatientAppointmentWrapperService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private filterComboHelper: AppointmentListFilterHelper,
		private masterDataService: MasterDataService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private router: Router,
		private activatedRoute: ActivatedRoute
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		this.currentRoute = this.router.routerState.snapshot.url;
		if (this.currentRoute.includes("doctor-opd") || this.currentRoute.includes("nurse-opd") || this.currentRoute.includes("operation")) {
			this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.visitDetail = res;
					this.initiatePage();
				}
        if (res?.isBillPaid) this.isViewOnly = true;
			});
		} else if (this.currentRoute.includes("ipd-nurse") || this.currentRoute.includes("ipd-doctor")) {
			this.ipdRequestStateService._currentIPDVisit$.pipe(this.pickUntil()).subscribe(res => {
				if (res) {
					this.visitDetail = res;
					this.initiatePage();
				}
			});
		}

		if (this.currentRoute.includes("patient-review")) {
			merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
				.pipe(this.pickUntil())
				.subscribe(res => {
					if (res) {
						this.visitDetail = res;
						this.initiatePage();
					}
				});
		}

    if (this.activatedRoute.snapshot.data["source_module"] === "lab-appointment") {
			merge(this.opdRequestStateService._currentOPDVisit$, this.ipdRequestStateService._currentIPDVisit$)
				.pipe(this.pickUntil())
				.subscribe(res => {
					if (res) {
						this.visitDetail = res;
						this.initiatePage();
					}
				});
		}
	}

	private initiatePage() {
		this.pageConfig.patient_uuid = this.visitDetail.patientIdUlid;
		this.getFacilityStationTypeEnum();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.loadPatientAppointmentList();
			this.setComboFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	private getFacilityStationTypeEnum() {
		forkJoin([
			this.masterDataService.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES),
			this.masterDataService.getMasterTypes(MasterDataEnum.NURSE_STATION_TYPES)
		])
			.pipe()
			.subscribe({
				next: response => {
					this.facilityResourceType = response[0].items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					this.stationType = response[1].items.find(value => value.label === NurseStationTypeEnum.OPD)?.idInt as number;
					this.filterComboHelper.facilityResourceType = this.facilityResourceType;
					this.filterComboHelper.stationType = this.stationType;
				}
			});
	}

	public setComboFilterConfig() {
		this.startDateFilterConfig = {
			buttonText$: this.translocoService.selectTranslate("start_date", {}, "corporateManagement"),
			label$: this.translocoService.selectTranslate("start_date", {}, "corporateManagement")
		};
		this.filtersComboList = [
			this.filterComboHelper.hospitalDepartment,
			this.filterComboHelper.statusFilter,
			this.filterComboHelper.typeFilter
		];
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.PATIENT_APPOINTMENT_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadPatientAppointmentList();
		}
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadPatientAppointmentList();
	}

	public loadPatientAppointmentList() {
		this.isLoading = true;

		this.patientAppointmentWrapperService
			.getPatientAppointments(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientAppointmentList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
          this.patientAppointmentList.forEach(appointment => {
            appointment.patient_uuid = this.visitDetail?.patientIdUlid;
          })
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("created_date", {}, "opd"),
				valueFieldPath: ["created_at"],
				fieldId: "created_at",
				width: "130px",
				sortable: false,
				show: true,
				hide: false,
			},
			{
				columnLabel: this.translocoService.selectTranslate("apt_date", {}, "opd"),
				valueFieldPath: ["appointment_date"],
				fieldId: "appointment_date",
				minWidth: "130px",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("apt_id_type", {}, "opd"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "150px",
				sortable: false,
				show: true,
				formatter: (rowData: any, colDef?: any) => {
					return `${rowData.id} / ${rowData.appointment_type?.name}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("hospital_clinic", {}, "opd"),
				valueFieldPath: ["hospital_name"],
				fieldId: "hospital_name",
				minWidth: "200px",
				sortable: false,
				show: true,
				hide: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("department_station", {}, "opd"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				minWidth: "200px",
				sortable: false,
				show: true,
				hide: false,
				formatter: (rowData: any, colDef?: any) => {
					return `${rowData.department_name} / ${rowData.station_name}`;
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("preorder", {}, "opd"),
				valueFieldPath: null,
				fieldId: "pre_order_request",
				minWidth: "120px",
				sortable: false,
				show: true,
				hide: false,
				formatter: (rowData: any, colDef?: any) => {
					if (rowData.pre_order_request.id) {
						return (
							rowData.pre_order_request.medication?.length +
							rowData.pre_order_request.supply?.length +
							rowData.pre_order_request.procedure?.length +
							rowData.pre_order_request.radiology?.length +
							rowData.pre_order_request.lab?.length
						);
					}
					return "-";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("doctor", {}, "opd"),
				valueFieldPath: ["doctor_name"],
				fieldId: "doctor_name",
				width: "200px",
				sortable: false,
				show: true,
				hide: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("scheduled_by", {}, "opd"),
				valueFieldPath: ["station_name"],
				fieldId: "station_name",
				sortable: false,
				width: "200px",
				show: true,
				hide: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: null,
				fieldId: "appointment_note",
				cellTemplate: this.noteTemplate,
				minWidth: "80px",
				sortable: false,
				show: true,
				hide: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "opd"),
				valueFieldPath: null,
				fieldId: "status",
				cellTemplate: this.statusTemplate,
				minWidth: "80px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "opd"),
				valueFieldPath: null,
				fieldId: "action",
				width: "150px",
				cellTemplate: this.actionTemplate,
				pinned: "right",
				fixed: true,
				show: true,
				disabled: true
			}
		];
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPatientAppointmentList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPatientAppointmentList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public viewClicked(rowData: PatientAppointmentViewModel) {
		this.appointmentDetailComponent.toggleDrawer();
		this.appointmentDetailComponent.viewModalData = rowData;
		this.appointmentDetailComponent.loadData();
	}

	public handleComboFilters(filtersData: any) {
		if (filtersData.appointment_status) {
			const checkedAppointmentStatus = filtersData.appointment_status
				.filter((item: any) => item.checked)
				.map((item: any) => item.value);
			this.pageConfig.appointment_status = checkedAppointmentStatus;
		} else {
			delete this.pageConfig.appointment_status;
		}
		if (filtersData.apt_id_type) {
			const checkedAppointmentType = filtersData.apt_id_type
				.filter((item: any) => item.checked)
				.map((item: any) => item.value);
			this.pageConfig.appointment_type = checkedAppointmentType;
		} else {
			delete this.pageConfig.appointment_type;
		}
		if (filtersData.hospital_name) {
			this.pageConfig.hospital_uuid = filtersData.hospital_name;
		} else {
			delete this.pageConfig.hospital_uuid;
		}
		if (filtersData.department_name) {
			this.pageConfig.department_uuid = filtersData.department_name;
		} else {
			delete this.pageConfig.department_uuid;
		}
		if (filtersData.station_name) {
			this.pageConfig.station_uuid = filtersData.station_name.toString();
		} else {
			delete this.pageConfig.station_uuid;
		}
		this.loadPatientAppointmentList();
	}

	startDateFilterEmit(data: any) {
		if (data) {
			const aptDate = formatLocalDateTime(data, "DD-MM-YYYY");
			this.pageConfig.appointment_date = aptDate;
		} else {
			delete this.pageConfig.appointment_date;
		}
		this.loadPatientAppointmentList();
	}
}
