import { uniq } from "lodash";

import { Location } from "@angular/common";
import { ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MedicalRecordsComponent } from "@shared/components/feature/medical-records/medical-records.component";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH } from "@shared/constants/utility";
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
export class ViewPatientDetailsLayoutComponent extends BaseComponent implements OnInit {
	idExam: any;
	data: any[] = [];
	patientId: string;
	visitId: string;
	admissionId: number | null;
	currentPatientDetail: PatientViewModel;
	totalItems: number = 0;
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	resultData: any;

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	isLoading = true;

	public doctorName: string;
	public tabName: string;
	department: string;

	constructor(
		private activatedRoute: ActivatedRoute,
		public dialog: MatDialog,
		private labService: LabAllHttpService,
		private opdWrapperService: OpdWrapperService,
		private location: Location,
		private cd: ChangeDetectorRef,
		private _opdRequestStateService: OPDRequestStateService,
		private matDialog: MatDialog,
		private _ipdRequestStateService: IPDRequestStateService,
		private _appointmentWrapperService: AppointmentWrapperService,
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPage(this.pageConfig);
		this.activatedRoute.paramMap.pipe(this.pickUntil()).subscribe(params => {
			const id = params.get("id");
			this.idExam = id;
			this.fetchOrderDetail(this.idExam, {});
		});
	}

	medicalRecordDialog() {
		this.matDialog.open(MedicalRecordsComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				patientId: this.patientId,
				visitId: this.visitId,
				visitType: "OPD"
			}
		});
	}

	fetchOrderDetail(id: string, data?: any) {
		this.isLoading = true;
		const { lab_class_id, severity } = data;
		const filters: any = cleanObj({ lab_class_id, severity });
		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			...filters
		};

		this.labService
			.getOrderDetailById(id, this.pageConfig.q.filters)
			.pipe(
				switchMap((response) => {
					this.resultData = response.data;
					this.patientId = this.resultData.patient_uuid;
					this.visitId = this.resultData.visit_uuid;

					this.doctorName = uniq(
						response.data.examination_details.map((item: { requester_name: string }) => item.requester_name)
					).join(", ");
					this.department = response.data.department_name;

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
					this.admissionId = res?.admitRequestId ?? null;
					this.isLoading = false;
				},
				error: error => {
					this.isLoading = false;
					console.error("Error fetching order detail", error);
				}
			});
	}

	setCurrentPatient(patientDetail: PatientViewModel) {
		this.currentPatientDetail = patientDetail;
		this.opdWrapperService.setCurrentPatient(patientDetail);
	}

	goBack(): void {
		this.location.back();
	}

	setCurrentVisit(visit: VisitViewModel) {
		this._opdRequestStateService.setCurrentOPDVisit(visit);
	}

	setCurrentAdmissionDetails(admissionDetail: IPDDoctorPatientListViewModel) {
    this._ipdRequestStateService.setCurrentIPDAdmission(admissionDetail);
  }
}
