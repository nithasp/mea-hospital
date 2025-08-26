import { Subscription } from "rxjs";

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH_XS } from "@shared/constants/utility";
import { IPatientMangementConsultsFilters } from "@shared/models/interfaces/filters/IPatientMangementConsultsFilters";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientManagementWrapperService } from "@shared/services/local-services/wrapper/patient-management-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

import { ConsultationService } from "../consultation.service";
import { DeleteConsultationComponent } from "../delete-consultation/delete-consultation.component";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { ActivatedRoute } from "@angular/router";

export enum consultStatusEnum {
	REQUESTED = "Requested",
	ON_SERVICE = "On-Service",
	OFF_SERVICE = "Off-Service"
}

export interface StatusDetail {
	text: string;
	enumValue: any;
}

@Component({
	selector: "app-consultation-list",
	templateUrl: "./consultation-list.component.html",
	styleUrls: ["./consultation-list.component.scss"]
})
export class ConsultationListComponent extends BaseComponent implements OnInit, OnDestroy {
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@Input() patientData?: any;
	@Input() userUUID?: string;
	@Input() userStaffUUID?: string;
	@Output() ViewData: EventEmitter<any> = new EventEmitter<any>();
  currentStaffType: any;
  public staffTypeEnum = StaffTypeEnum;

	constructor(
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private patientManagementWrapperService: PatientManagementWrapperService,
		private consultationService: ConsultationService,
    private authenticationService: AuthenticationService,
    private activatedRoute: ActivatedRoute,
	) {
		super();
	}

	private subscription = new Subscription();

	private consultsStatusConfig: Record<consultStatusEnum, StatusDetail> = {
		[consultStatusEnum.REQUESTED]: { text: consultStatusEnum.REQUESTED, enumValue: StatusEnum.yellow },
		[consultStatusEnum.ON_SERVICE]: { text: consultStatusEnum.ON_SERVICE, enumValue: StatusEnum.success },
		[consultStatusEnum.OFF_SERVICE]: { text: consultStatusEnum.OFF_SERVICE, enumValue: StatusEnum.neutral }
	};

	public pageConfigConsults: IPatientMangementConsultsFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number;
	public isLoading: boolean;
	public statusEnum = StatusEnum;

	consultsListData: any;
	columns: any[];
	isFilterEmpty: boolean;
	isEnumLoading: boolean;

	// isMatchAccess: any;
	consultStatusEnum = consultStatusEnum;
  isViewOnly: boolean = false;

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("consult_date", {}, "ipd"),
				valueFieldPath: ["date"],
				fieldId: "date",
				show: true,
				disabled: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("doctor", {}, "ipd"),
				valueFieldPath: ["doctor_name"],
				fieldId: "doctor_name",
				show: true,
				disabled: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "ipd"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				show: true,
				disabled: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("station", {}, "ipd"),
				valueFieldPath: ["station_name"],
				fieldId: "station_name",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("request_by", {}, "ipd"),
				valueFieldPath: ["request_by"],
				fieldId: "request_by",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("consults_to", {}, "ipd"),
				valueFieldPath: ["consults_to"],
				fieldId: "consults_to",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "ipd"),
				valueFieldPath: ["status"],
				fieldId: "status",
				cellTemplate: this.statusTemplate,
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.actionTemplate,
				pinned: "right",
        hide: this.isViewOnly
			}
		];
	}

	get pageNumber(): number {
		return (this.pageConfigConsults.page_no as number) || 1;
	}
  public get isDoctor(): boolean {
		return this.currentStaffType === this.staffTypeEnum.DOCTOR;
	}

	ngOnInit(): void {
    this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		this.setTableConfig();
		this.subscription.add(
			this.consultationService.consultationRefreshed$.subscribe(refresh => {
				if (refresh) {
					this.getConsultList();
				}
			})
		);

		this.getConsultList();
    this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe(res => {
			this.currentStaffType = res.medType.label;
		});
	}

	getConsultList() {
		this.isLoading = true;
		const fitlers = {
			...this.pageConfigConsults,
			...this.patientData
		};
		this.patientManagementWrapperService
			.getAllConsults(fitlers)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.consultsListData = (response.content ?? []).map(consult => ({
						...consult,
						isMatch: consult.doctor_uuid === this.userStaffUUID,
						isEdit: this.userUUID === consult.request_by_uuid,
						ward_name: consult.ward_name
						// consult.doctor_uuid === this.userStaffUUID ||
					}));
					this.totalItems = response.total_elements ?? 0;
					this.isLoading = false;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfigConsults, data);
		this.getConsultList();
	}

	sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfigConsults, data);
		this.getConsultList();
	}

	getSeverityStatusText(status: consultStatusEnum): string {
		return this.consultsStatusConfig[status]?.text || "Unknown";
	}

	getSeverityStatusValue(status: consultStatusEnum): any {
		return this.consultsStatusConfig[status]?.enumValue || StatusEnum.nothing;
	}

	public onView(data: any, isdoctorNotSelected:Boolean) {
    data.isdoctorNotSelected =isdoctorNotSelected;
		this.ViewData.emit(data);
	}

	public onEdit(data: any): void {
		data.isEdit = true;
		this.ViewData.emit(data);
	}

	public onDelete(data: any) {
		this.matDialog
			.open(DeleteConsultationComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_XS,
				data: { data }
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: rowsData => {
					this.getConsultList();
				}
			});
	}


	override ngOnDestroy(): void {
		this.subscription.unsubscribe();
	}
}
