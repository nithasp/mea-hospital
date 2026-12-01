import { Observable,pipe,finalize } from "rxjs";
import { AfterViewInit, Component, OnDestroy, OnInit,ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { BehaviorSubject } from "rxjs";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { IpdWrapperService } from "@shared/services/local-services/wrapper/ipd-wrapper.service.";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IPDDoctorPatientListPayload } from "@shared/models/payload/ipd-doctor-patient-list.payload";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { redirectToRelatedModulePath } from "@shared/functions";

@Component({
  selector: "app-ipd-patient-data",
  templateUrl: "./ipd-patient-data.component.html",
  styleUrls: ["./ipd-patient-data.component.scss"],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ipd" }]
})
export class IpdPatientDataComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
  public isLoading = false;
  public admissionId: number;
  public patientUUId: string;
  public visitUUId: string;
  public doctorUUId: string;
  public currentVisitDetail: VisitViewModel;
  public patientDetail: PatientViewModel;
  public currentAdmissionDetail: IPDDoctorPatientListViewModel;
  public isDoctorUpdating: boolean = false;
  public currentUser = this._authenticationService.currentUser;

  visitIdSubject: BehaviorSubject<string>;
  public ipdVisitId:string;
  public consultId: number;
  public opdVisitId: string;
  public currentConsultDetail: VisitViewModel;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private breadcrumpV2: BreadcrumbV2Helper,
    private translocoService: TranslocoService,
    private ipdRequestStateService: IPDRequestStateService,
    private ipdWrapperService: IpdWrapperService,
    private utilityService: UtilityService,
    private _authenticationService: AuthenticationService
  ) {
    super();
    this.visitIdSubject = new BehaviorSubject<string>(this.activatedRoute.snapshot.queryParams["visitId"]);
  }

  ngOnInit(): void {

    this.activatedRoute.params.pipe(this.pickUntil()).subscribe(res => {
      this.patientUUId = res["patientId"];
      this.admissionId = Number(res["admissionId"]);
    });
    this.activatedRoute.queryParams.subscribe(queryParams => {
      this.ipdVisitId = queryParams['visitId'];
      this.opdVisitId = queryParams['opd'];
      this.consultId = queryParams['consultId'];
    });

    this.visitIdSubject.pipe(this.pickUntil()).subscribe((newVisitId: string) => {
      this.visitUUId = newVisitId;
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setBreadcrumbV2();
    }, TABLE_LOAD_DELAY);
  }

  setCurrentVisitDetails(visitDetail: VisitViewModel) {
    this.currentVisitDetail = visitDetail;
    this.ipdRequestStateService.setCurrentIPDVisit(visitDetail);
    this.isLoading = false;
  }

  setCurrentAdmissionDetails(admissionDetail: IPDDoctorPatientListViewModel) {
    this.currentAdmissionDetail = admissionDetail;
    this.ipdRequestStateService.setCurrentIPDAdmission(admissionDetail);
    this.doctorUUId = admissionDetail.doctor_uuid;
    this.isLoading = false;
  }

  handleNpoChange(event: { npo: number; admissionData: IPDDoctorPatientListViewModel }) {
    const mappedPayload = IPDDoctorPatientListPayload.mapFromViewModel({
      ...event.admissionData,
      npo: event.npo
    });

    this.ipdWrapperService
      .updateAdmission(mappedPayload)
      .pipe(this.pickFirstOrUntil())
      .subscribe({
        next: response => {
          this.ipdRequestStateService.setCurrentIPDAdmission({
            ...(this.ipdRequestStateService.currentIPDAdmission as IPDDoctorPatientListViewModel),
            npo: event.npo
          });
        },
        error: err => {
          this.ipdRequestStateService.setCurrentIPDAdmission({
            ...(this.ipdRequestStateService.currentIPDAdmission as IPDDoctorPatientListViewModel),
            npo: event.npo === 0 ? 1 : 0
          });
          this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
        }
      });
  }

  public onVisitChanges(event: VisitViewModel) {
    if (this.visitUUId == event.visitIdUlid) return;

    const currentUrl = this.router.url;
		const baseUrl = this.router.url.split("/")[1];

    this.isLoading = true;

		const newUrlTree = redirectToRelatedModulePath(baseUrl, event, this.router, this.router.parseUrl(currentUrl));

		this.router.navigateByUrl(newUrlTree);

		this.visitIdSubject.next(event.visitIdUlid);
  }

  protected setPatientDetail(data: PatientViewModel): void {
    this.patientDetail = data;
    this.ipdRequestStateService.setPatienDetail(data);
  }

  private setBreadcrumbV2(): void {
    const url = this.router.url;
    const isDoctorRoute = url.includes('ipd-doctor');
    const baseRoute = isDoctorRoute ? MAIN_MENU_ROUTES.ipdDoctor : MAIN_MENU_ROUTES.ipdNurse;
    const subMenuRoute = isDoctorRoute ? SUB_MENU_ROUTES.ipdDoctorPatientList : SUB_MENU_ROUTES.ipdNursePatientList;
    const listURL = `/${baseRoute}/${subMenuRoute}`;

    const breadcrumbItems = [
      {
        label: this.translocoService.selectTranslate(isDoctorRoute ? "ipd_doctor" : "ipd_nurse", {}, "breadcrumb"),
        url: `/${baseRoute}`
      },
      {
        label: this.translocoService.selectTranslate(isDoctorRoute ? "patient_list" : "patient_list", {}, "breadcrumb"),
        url: listURL
      },
      {
        label: this.translocoService.selectTranslate("patient_data", {}, "breadcrumb"),
        url: listURL
      }
    ];

    this.breadcrumpV2.setBreadcrumbV2({
      headerTitle: this.translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
      items: breadcrumbItems
    });
  }


  public updatePrimaryDoctor(event: IDoctorInfo) {
    this.isDoctorUpdating = true;

    const doctorName = (event.fullNameWithInitial ?? event.fullNameWithInitialTH) as string;

    this.ipdWrapperService
      .forwardToDoctor(this.admissionId, event.idUlid, doctorName, this.visitUUId)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => (this.isDoctorUpdating = false))
      )
      .subscribe({
        next: response => {
          this.doctorUUId = event.idUlid;
          this.ipdRequestStateService.setCurrentIPDAdmission({
            ...(this.ipdRequestStateService.currentIPDAdmission as IPDDoctorPatientListViewModel),
            doctor_uuid: this.doctorUUId,
            doctor_name: doctorName
          });
        },
        error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
      });
  }

  onEditPatient() {
    this.router.navigate([`registration/patient-list/${this.patientUUId}/edit`]).then();
  }
  setCurrentConsultDetails(visitDetail: VisitViewModel) {
    this.currentConsultDetail = visitDetail;
    this.ipdRequestStateService.setCurrentOpdConsultVisit(visitDetail);
    this.isLoading = false;
}
  override ngOnDestroy(): void {
    super.ngOnDestroy();

    this.ipdRequestStateService.resetState();
  }
}
