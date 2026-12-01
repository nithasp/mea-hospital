import { uniq } from "lodash";

import { Location } from "@angular/common";
import { AfterViewInit, Component, OnDestroy, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MedicalRecordsComponent } from "@shared/components/feature/medical-records/medical-records.component";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { cleanObj } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { of, switchMap } from "rxjs";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";

@Component({
	selector: "app-view-patient-details-layout",
	templateUrl: "./view-patient-details-layout.component.html",
	styleUrls: ["./view-patient-details-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ViewPatientDetailsLayoutComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
	idExam: any;
	doctorName: string;
	visitId: any;
	patientId: any;
	admissionId: number | null;
	currentPatientDetail: PatientViewModel;

	data: any[] = [];
	totalItems: number = 0;

	isLoading = true;
	department: string;

	constructor(
		private activatedRoute: ActivatedRoute,
		public dialog: MatDialog,
		private labService: LabAllHttpService,
		private opdWrapperService: OpdWrapperService,
		private location: Location,
		private _opdRequestStateService: OPDRequestStateService,
		private _ipdRequestStateService: IPDRequestStateService,
		private _appointmentWrapperService: AppointmentWrapperService,
	) {
		super();
	}

	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	ngOnInit(): void {
		this.activatedRoute.paramMap.pipe(this.pickUntil()).subscribe(params => {
			const id = params.get("id");
			this.idExam = id;
			if (id) {
				this.fetchReportResults(id, {});
			}
		});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.fetchReportResults(this.idExam, {});
		}, TABLE_LOAD_DELAY);
	}

	fetchReportResults(id: string, data: any) {
		this.isLoading = true;
		const filters: any = cleanObj(data);

		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			...filters
		};
		this.labService
			.getOrderReportDetailById(id, this.pageConfig.q.filters)
			.pipe(
				switchMap((response) => {
					this.data = this.preprocessData(response.data.examination_details);
					this.department = response.data.department_name;
					this.doctorName = uniq(response.data.examination_details.map((item: any) => item.requester_name)).join(", ");
					this.totalItems = this.data.length;
					this.visitId = response.data.visit_uuid;
					this.patientId = response.data.patient_uuid;

					if(response.data.visit_type === "IPD") {
						return this._appointmentWrapperService.getVisitById(this.visitId);
					} else {
						return of({} as VisitViewModel);
					}
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: res => {
					this.isLoading = false;
					this.admissionId = res?.admitRequestId ?? null;
				},
				error: error => {
					this.isLoading = false;
					console.error("Error fetching order detail", error);
				}
			});
	}

	preprocessData(data: any[]): any[] {
		return data.map(item => {
			const lastReport = item.reports && item.reports.length > 0 ? item.reports[0] : null;
			return {
				...item,
				latestReportedBy: lastReport ? lastReport.reported_by : "-",
				latestApprovedBy: lastReport ? lastReport.approved_by : "-"
			};
		});
	}

	goBack(): void {
		this.location.back();
	}

	setCurrentPatient(patientDetail: PatientViewModel) {
		this.currentPatientDetail = patientDetail;
		this.opdWrapperService.setCurrentPatient(patientDetail);
	}

	setCurrentVisit(visit: VisitViewModel) {
		this._opdRequestStateService.setCurrentOPDVisit(visit);
	}

	setCurrentAdmissionDetails(admissionDetail: IPDDoctorPatientListViewModel) {
    this._ipdRequestStateService.setCurrentIPDAdmission(admissionDetail);
  }

	medicalRecordDialog() {
		this.dialog.open(MedicalRecordsComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				patientId: this.patientId,
				visitId: this.visitId,
				visitType: "OPD"
			}
		});
	}
}
